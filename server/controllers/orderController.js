import asyncHandler from 'express-async-handler';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import User from '../models/User.js';
import Settings from '../models/Settings.js';
import {
  FREE_SHIPPING_THRESHOLD,
  FREE_SHIPPING_CHARGE,
} from '../config/shipping.js';
import { canTransition } from '../utils/orderStateMachine.js';
import { audit } from '../middleware/auditLogger.js';
import {
  sendOrderConfirmation,
  sendOrderProcessing,
  sendOrderShipped,
  sendOrderDelivered,
  sendOrderCancelled,
  sendRefundConfirmation,
  sendLowStockAlert,
  sendNewOrderAlert,
} from '../utils/sendEmail.js';
import logger from '../utils/logger.js';
import { getRazorpay } from '../config/razorpay.js';
import { razorpayErrorMessage } from '../utils/razorpayError.js';
import { withRetryableTransaction } from '../utils/transactionRetry.js';
import { generateInvoiceBuffer, invoiceNumberFor } from '../utils/invoicePdf.js';


export const restoreItemStock = async (orderItems) => {
  for (const item of orderItems) {
    await Product.findByIdAndUpdate(
      item.product,
      { $inc: { stock: item.quantity } }
    );

    if (item.variant) {
      await Product.findOneAndUpdate(
        { _id: item.product, 'variants.weight': item.variant },
        { $inc: { 'variants.$.stock': item.quantity } }
      );
    }
  }
};

const refundOrderPayment = async (order, reason) => {
  if (!order.isPaid || order.paymentMethod === 'cod' || !order.paymentResult?.razorpay_payment_id) {
    return { attempted: false };
  }
  if (order.paymentResult.refund_id) {
    return { attempted: false, alreadyRefunded: true };
  }

  try {
    const razorpay = getRazorpay();
    const refund = await razorpay.payments.refund(
      order.paymentResult.razorpay_payment_id,
      {
        amount: Math.round(order.totalAmount * 100),
        notes: {
          reason,
          order_id: order._id.toString(),
        },
      }
    );
    order.paymentResult.refund_id     = refund.id;
    order.paymentResult.refund_status = refund.status;

    if (order.user?.email) {
      sendRefundConfirmation(order, order.user.email, refund.id).catch((err) =>
        logger.error(`Refund confirmation email failed for order ${order._id}: ${err.message}`)
      );
    }
    logger.info(`Refund initiated for order ${order._id}: ${refund.id}`);
    return { attempted: true, success: true };
  } catch (err) {
    const message = razorpayErrorMessage(err);
    logger.error(`Refund failed for order ${order._id}: ${message}`);
    order.paymentResult.refund_error = message;
    return { attempted: true, success: false, error: message };
  }
};

const validateCoupon = async (code, subtotal) => {
  if (!code) return { coupon: null, discountAmount: 0 };

  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
  if (!coupon) {
    const err = new Error('Invalid coupon');
    err.statusCode = 400;
    throw err;
  }
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    const err = new Error('Coupon expired');
    err.statusCode = 400;
    throw err;
  }
  if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
    const err = new Error('Minimum order not met for coupon');
    err.statusCode = 400;
    throw err;
  }
  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
    const err = new Error('Coupon usage limit reached');
    err.statusCode = 400;
    throw err;
  }

  let discountAmount = 0;
  if (coupon.discountType === 'percentage') {
    discountAmount = (subtotal * coupon.discountValue) / 100;
    if (coupon.maxDiscount) discountAmount = Math.min(discountAmount, coupon.maxDiscount);
  } else {
    discountAmount = coupon.discountValue;
  }
  discountAmount = Math.min(discountAmount, subtotal);

  return { coupon, discountAmount };
};


export const createOrder = asyncHandler(async (req, res) => {
  const {
    orderItems,
    shippingAddress,
    paymentMethod,
    couponCode,
    deliveryCharge = 0,
    idempotencyKey,
  } = req.body;

  if (!orderItems?.length) {
    res.status(400);
    throw new Error('No order items');
  }

  if (idempotencyKey) {
    const existing = await Order.findOne({ idempotencyKey, user: req.user._id });
    if (existing) {
      return res.status(200).json(existing);
    }
  }

  const lowStockAlerts = [];

  try {
    const order = await withRetryableTransaction(async (session) => {
      lowStockAlerts.length = 0;

      let subtotal = 0;
      const items = [];

      for (const item of orderItems) {
        const product = await Product.findOneAndUpdate(
          { _id: item.product, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { new: true, session }
        );

        if (!product) {
          const exists = await Product.findById(item.product).session(session);
          if (!exists) {
            const err = new Error(`Product not found: ${item.product}`);
            err.statusCode = 404;
            throw err;
          }
          const err = new Error(`Insufficient stock for: ${exists.name}`);
          err.statusCode = 400;
          throw err;
        }

        let matchedVariant = null;
        if (item.variant) {
          const variantUpdated = await Product.findOneAndUpdate(
            {
              _id: product._id,
              'variants.weight': item.variant,
              'variants.stock': { $gte: item.quantity },
            },
            { $inc: { 'variants.$.stock': -item.quantity } },
            { new: true, session }
          );
          if (!variantUpdated) {
            const err = new Error(
              `Insufficient stock for variant "${item.variant}" of "${product.name}"`
            );
            err.statusCode = 400;
            throw err;
          }
          matchedVariant = variantUpdated.variants.find((v) => v.weight === item.variant);
        }

        const price = matchedVariant?.price ?? product.price;
        subtotal += price * item.quantity;
        items.push({
          product: product._id,
          name:     product.name,
          image:    product.images?.[0]?.url || '',
          quantity: item.quantity,
          variant:  item.variant || '',
          price,
        });

        if (product.stock <= 5) {
          lowStockAlerts.push(product);
        }
      }

      let couponDoc    = null;
      let discountAmount = 0;

      if (couponCode) {
        const v = await validateCoupon(couponCode, subtotal);
        discountAmount = v.discountAmount;

        if (v.coupon) {
          const updated = await Coupon.findOneAndUpdate(
            {
              _id: v.coupon._id,
              $or: [
                { usageLimit: null },
                { $expr: { $lt: ['$usedCount', '$usageLimit'] } },
              ],
            },
            { $inc: { usedCount: 1 } },
            { new: true, session }
          );
          if (!updated) {
            const err = new Error('Coupon usage limit reached');
            err.statusCode = 400;
            throw err;
          }
          couponDoc = updated;
        }
      }

      const storeSettings = await Settings.findOne().lean();
      const EXPRESS_DELIVERY_CHARGE  = storeSettings?.expressShippingCharge  ?? 120;
      const STANDARD_SHIPPING_CHARGE = storeSettings?.standardShippingCharge ?? FREE_SHIPPING_CHARGE;
      const FREE_THRESHOLD           = storeSettings?.freeShippingThreshold  ?? FREE_SHIPPING_THRESHOLD;

      if (paymentMethod === 'cod' && !storeSettings?.codEnabled) {
        const err = new Error('Cash on Delivery is currently unavailable');
        err.statusCode = 400;
        throw err;
      }

      const clientCharge = Number(deliveryCharge || 0);
      let validatedDeliveryCharge;
      if (clientCharge === EXPRESS_DELIVERY_CHARGE) {
        validatedDeliveryCharge = EXPRESS_DELIVERY_CHARGE;
      } else if (clientCharge === 0) {
        validatedDeliveryCharge = 0;
      } else if (clientCharge === STANDARD_SHIPPING_CHARGE && subtotal < FREE_THRESHOLD) {
        validatedDeliveryCharge = STANDARD_SHIPPING_CHARGE;
      } else {
        const err = new Error(`Invalid delivery charge: ${clientCharge}`);
        err.statusCode = 400;
        throw err;
      }

      const totalAmount = Math.max(0, subtotal - discountAmount + validatedDeliveryCharge);

      const [created] = await Order.create(
        [
          {
            user:            req.user._id,
            orderItems:      items,
            shippingAddress,
            paymentMethod,
            idempotencyKey:  idempotencyKey || undefined,
            coupon:          couponDoc?._id,
            subtotal,
            discountAmount,
            deliveryCharge: validatedDeliveryCharge,
            totalAmount,
            isPaid:          false,
            orderStatus:     'pending',
          },
        ],
        { session }
      );

      return created;
    });


    for (const product of lowStockAlerts) {
      sendLowStockAlert(product).catch((err) =>
        logger.error(`Low-stock alert failed for "${product.name}": ${err.message}`)
      );
    }

    if (paymentMethod === 'cod') {
      try {
        const user = await User.findById(req.user._id);
        if (user?.email) {
          sendOrderConfirmation(user.email, user.name, order).catch((err) =>
            logger.error(`COD confirmation email failed for order ${order._id}: ${err.message}`)
          );
          sendNewOrderAlert(order, user.name, user.email).catch((err) =>
            logger.error(`New-order admin alert failed for order ${order._id}: ${err.message}`)
          );
        }
      } catch (emailErr) {
        logger.error(`Post-commit user lookup failed for order ${order._id}: ${emailErr.message}`);
      }
    }

    res.status(201).json(order);
  } catch (err) {
    if (err.code === 11000 && idempotencyKey) {
      const existing = await Order.findOne({ idempotencyKey, user: req.user._id });
      if (existing) {
        return res.status(200).json(existing);
      }
    }

    if (err.statusCode && !res.statusCode) res.status(err.statusCode);
    throw err;
  }
});


export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
  res.json(orders);
});


export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  const uid = order.user?._id?.toString?.() ?? order.user?.toString?.();
  if (uid !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized');
  }
  res.json(order);
});


export const getOrderInvoice = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized');
  }
  if (order.orderStatus === 'pending' || order.orderStatus === 'cancelled') {
    res.status(400);
    throw new Error('Invoice is not available for this order yet');
  }

  const settings = await Settings.findOne().lean();
  const pdf = await generateInvoiceBuffer(order, settings);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${invoiceNumberFor(order)}.pdf"`);
  res.send(pdf);
});


export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOneAndUpdate(
    {
      _id:         req.params.id,
      user:        req.user._id,
      orderStatus: { $in: ['pending', 'confirmed'] },
    },
    { $set: { orderStatus: 'cancelled' } },
    { new: true }
  ).populate('user', 'email name');

  if (!order) {
    const existing = await Order.findById(req.params.id);
    if (!existing || existing.user.toString() !== req.user._id.toString()) {
      res.status(404);
      throw new Error('Order not found');
    }
    res.status(400);
    throw new Error(
      `Cannot cancel an order that is already "${existing.orderStatus}"`
    );
  }

  await restoreItemStock(order.orderItems);

  await refundOrderPayment(order, 'Customer cancelled order');

  await order.save();

  if (order.user?.email) {
    sendOrderCancelled(order, order.user.email, 'Cancelled by customer').catch((err) =>
      logger.error(`Cancellation email failed for order ${order._id}: ${err.message}`)
    );
  }

  res.json(order);
});


export const getAllOrders = asyncHandler(async (req, res) => {
  const page  = Math.max(1, parseInt(req.query.page)  || 1);
  const limit = Math.min(100, parseInt(req.query.limit) || 20);
  const skip  = (page - 1) * limit;

  const filter = {};
  if (req.query.status) filter.orderStatus = req.query.status;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  res.json({ orders, page, pages: Math.ceil(total / limit), total });
});


export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'email name');
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const previousStatus = order.orderStatus;
  const newStatus      = req.body.orderStatus;

  if (newStatus !== previousStatus && !canTransition(previousStatus, newStatus)) {
    res.status(400);
    throw new Error(
      `Invalid status transition: "${previousStatus}" → "${newStatus}"`
    );
  }

  order.orderStatus = newStatus;
  if (newStatus === 'delivered') order.deliveredAt = new Date();

  if (newStatus === 'cancelled' && previousStatus !== 'cancelled') {
    await restoreItemStock(order.orderItems);
    await refundOrderPayment(order, 'Cancelled by admin');
  }

  await order.save();

  await audit(req.user, 'UPDATE_ORDER_STATUS', 'Order', order._id,
    { orderStatus: previousStatus },
    { orderStatus: newStatus }
  );

  if (order.user?.email && previousStatus !== newStatus) {
    try {
      if (newStatus === 'processing') await sendOrderProcessing(order, order.user.email);
      else if (newStatus === 'shipped')   await sendOrderShipped(order, order.user.email, order.trackingNumber);
      else if (newStatus === 'delivered') await sendOrderDelivered(order, order.user.email);
      else if (newStatus === 'cancelled') await sendOrderCancelled(order, order.user.email, 'Cancelled by admin');
    } catch (err) {
      logger.error(`Status email failed for order ${order._id}: ${err.message}`);
    }
  }

  res.json(order);
});


export const addTracking = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'email name');
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  order.trackingNumber = req.body.trackingNumber;

  if (order.orderStatus === 'processing' && canTransition('processing', 'shipped')) {
    order.orderStatus = 'shipped';
  }

  await order.save();

  if (order.user?.email) {
    sendOrderShipped(order, order.user.email, order.trackingNumber).catch((err) =>
      logger.error(`Shipment email failed for order ${order._id}: ${err.message}`)
    );
  }

  res.json(order);
});


export const bulkUpdateOrderStatus = asyncHandler(async (req, res) => {
  const { ids, status } = req.body;
  if (!ids?.length) {
    res.status(400);
    throw new Error('No order IDs provided');
  }

  const results  = [];
  const skipped  = [];

  for (const id of ids) {
    try {
      const order = await Order.findById(id).populate('user', 'email name');
      if (!order) continue;

      const previousStatus = order.orderStatus;

      if (!canTransition(previousStatus, status)) {
        skipped.push({ id, reason: `${previousStatus} → ${status} not allowed` });
        continue;
      }

      order.orderStatus = status;
      if (status === 'delivered') order.deliveredAt = new Date();

      if (status === 'cancelled' && previousStatus !== 'cancelled') {
        await restoreItemStock(order.orderItems);
        await refundOrderPayment(order, 'Cancelled by admin (bulk action)');
      }

      await order.save();

      if (order.user?.email && previousStatus !== status) {
        try {
          if (status === 'processing') await sendOrderProcessing(order, order.user.email);
          else if (status === 'shipped')   await sendOrderShipped(order, order.user.email, order.trackingNumber);
          else if (status === 'delivered') await sendOrderDelivered(order, order.user.email);
          else if (status === 'cancelled') await sendOrderCancelled(order, order.user.email, 'Cancelled by admin');
        } catch (err) {
          logger.error(`Bulk-status email failed for order ${id}: ${err.message}`);
        }
      }

      results.push(order);
    } catch (err) {
      logger.error(`Bulk-status update failed for order ${id}: ${err.message}`);
      skipped.push({ id, reason: err.message });
    }
  }

  res.json({ updated: results, skipped });
});


export const refundOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'email name');
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (!order.isPaid || order.paymentMethod === 'cod' || !order.paymentResult?.razorpay_payment_id) {
    res.status(400);
    throw new Error('This order was not paid online and cannot be refunded here');
  }

  if (order.paymentResult.refund_id) {
    res.status(400);
    throw new Error('This order has already been refunded');
  }

  const result = await refundOrderPayment(order, 'Refund issued by admin');
  await order.save();

  await audit(
    req.user, 'REFUND_ORDER', 'Order', order._id,
    null,
    {
      refund_id:     order.paymentResult.refund_id,
      refund_status: order.paymentResult.refund_status,
      refund_error:  order.paymentResult.refund_error,
    }
  );

  if (!result.success) {
    res.status(502);
    throw new Error(order.paymentResult.refund_error || 'Refund failed — check the Razorpay dashboard');
  }

  res.json(order);
});
