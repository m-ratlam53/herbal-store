import asyncHandler from 'express-async-handler';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { getRazorpay } from '../config/razorpay.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import Settings from '../models/Settings.js';
import WebhookLog from '../models/WebhookLog.js';
import { sendOrderConfirmation, sendRefundConfirmation, sendNewOrderAlert } from '../utils/sendEmail.js';
import logger from '../utils/logger.js';
import { restoreItemStock } from './orderController.js';
import { razorpayErrorMessage } from '../utils/razorpayError.js';

export const createRazorpayOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  if (!orderId) {
    res.status(400);
    throw new Error('orderId is required');
  }

  const dbOrder = await Order.findById(orderId);
  if (!dbOrder) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (dbOrder.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized');
  }
  if (dbOrder.paymentMethod !== 'razorpay') {
    res.status(400);
    throw new Error('Order is not a Razorpay payment order');
  }
  if (dbOrder.isPaid) {
    res.status(400);
    throw new Error('Order is already paid');
  }

  const razorpay = getRazorpay();
  const existingId = dbOrder.paymentResult?.razorpay_order_id;

  if (existingId) {
    try {
      const existingOrder = await razorpay.orders.fetch(existingId);

      if (existingOrder.status === 'paid') {
        const alreadyPaidErr = new Error('Payment already completed for this order — refresh to see the updated status');
        alreadyPaidErr.statusCode = 409;
        throw alreadyPaidErr;
      }

      return res.json({ success: true, order: existingOrder });
    } catch (err) {
      if (err.statusCode === 409) {
        res.status(409);
        throw err;
      }
      logger.warn(
        `Could not reuse existing Razorpay order ${existingId} for order ${dbOrder._id}, creating a new one: ${razorpayErrorMessage(err)}`
      );
    }
  }

  const options = {
    amount:   Math.round(dbOrder.totalAmount * 100),
    currency: 'INR',
    receipt:  `ord_${orderId}`,
  };

  const razorpayOrder = await razorpay.orders.create(options);

  const claimed = await Order.findOneAndUpdate(
    { _id: dbOrder._id, 'paymentResult.razorpay_order_id': existingId ?? null },
    { $set: { 'paymentResult.razorpay_order_id': razorpayOrder.id } },
    { new: true }
  );

  if (!claimed) {
    const winner = await Order.findById(dbOrder._id);
    const winningOrder = await razorpay.orders.fetch(winner.paymentResult.razorpay_order_id);
    return res.json({ success: true, order: winningOrder });
  }

  res.json({ success: true, order: razorpayOrder });
});

const safeEqualHex = (expectedHex, providedHex) => {
  if (typeof providedHex !== 'string') return false;
  const expected = Buffer.from(expectedHex, 'hex');
  const provided = Buffer.from(providedHex, 'hex');
  if (expected.length !== provided.length) return false;
  return crypto.timingSafeEqual(expected, provided);
};

export const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    res.status(400);
    throw new Error('Missing payment verification fields');
  }

  if (!process.env.RAZORPAY_KEY_SECRET) {
    res.status(500);
    throw new Error('Payment configuration error');
  }

  const body        = `${razorpay_order_id}|${razorpay_payment_id}`;
  const expectedSig = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest('hex');

  if (!safeEqualHex(expectedSig, razorpay_signature)) {
    res.status(400);
    return res.json({ success: false, message: 'Invalid payment signature' });
  }

  const dbOrder = await Order.findOne({ 'paymentResult.razorpay_order_id': razorpay_order_id });

  if (!dbOrder) {
    res.status(404);
    throw new Error('No order found for this payment');
  }

  if (dbOrder.paymentMethod !== 'razorpay') {
    res.status(400);
    throw new Error('Order is not a Razorpay payment order');
  }

  if (dbOrder.user.toString() !== req.user._id.toString()) {
    logger.warn(
      `Payment verification ownership mismatch: user ${req.user._id} attempted to verify order ${dbOrder._id} owned by ${dbOrder.user}`
    );
    res.status(403);
    throw new Error('Not authorized');
  }

  if (orderId && orderId !== dbOrder._id.toString()) {
    logger.warn(
      `Payment verification order mismatch: request claimed orderId ${orderId} but signature resolves to order ${dbOrder._id}`
    );
    res.status(400);
    throw new Error('Order mismatch: this payment does not belong to the specified order');
  }

  if (dbOrder.isPaid) {
    return res.json({ success: true, message: 'Payment already verified' });
  }

  let payment;
  try {
    const razorpay = getRazorpay();
    payment = await razorpay.payments.fetch(razorpay_payment_id);
  } catch (err) {
    logger.error(`Razorpay payment fetch failed for ${razorpay_payment_id} (order ${dbOrder._id}): ${razorpayErrorMessage(err)}`);
    res.status(502);
    throw new Error('Unable to verify payment with Razorpay. Please contact support.');
  }

  if (payment.order_id !== razorpay_order_id) {
    logger.error(
      `Razorpay payment ${razorpay_payment_id} order_id mismatch: expected ${razorpay_order_id}, got ${payment.order_id}`
    );
    res.status(400);
    throw new Error('Payment/order mismatch');
  }

  if (payment.status !== 'captured') {
    res.status(400);
    throw new Error(`Payment not captured (status: ${payment.status})`);
  }

  const expectedAmountPaise = Math.round(dbOrder.totalAmount * 100);
  if (payment.amount !== expectedAmountPaise || payment.currency !== 'INR') {
    logger.error(
      `CRITICAL amount mismatch for order ${dbOrder._id}: expected ${expectedAmountPaise} INR, Razorpay reports ${payment.amount} ${payment.currency}`
    );
    res.status(409);
    throw new Error('Payment amount does not match order amount');
  }

  const claimed = await Order.findOneAndUpdate(
    { _id: dbOrder._id, isPaid: false },
    {
      $set: {
        isPaid:      true,
        paidAt:      new Date(),
        orderStatus: 'confirmed',
        'paymentResult.razorpay_order_id':   razorpay_order_id,
        'paymentResult.razorpay_payment_id': razorpay_payment_id,
        'paymentResult.razorpay_signature':  razorpay_signature,
      },
    },
    { new: true }
  );

  if (!claimed) {
    return res.json({ success: true, message: 'Payment verified' });
  }

  logger.info(`Order ${claimed._id} confirmed via verifyPayment (payment ${razorpay_payment_id})`);

  const user = await User.findById(claimed.user);
  if (user?.email) {
    sendOrderConfirmation(user.email, user.name, claimed).catch((err) =>
      logger.error(`Confirmation email failed in verifyPayment for order ${claimed._id}: ${err.message}`)
    );
    sendNewOrderAlert(claimed, user.name, user.email).catch((err) =>
      logger.error(`New-order admin alert failed in verifyPayment for order ${claimed._id}: ${err.message}`)
    );
  }

  res.json({ success: true, message: 'Payment verified' });
});

export const confirmCod = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.body.orderId);
  if (!order || order.user.toString() !== req.user._id.toString()) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (order.paymentMethod !== 'cod') {
    res.status(400);
    throw new Error('Not a COD order');
  }
  if (order.orderStatus !== 'pending') {
    res.status(400);
    throw new Error(`Order is already ${order.orderStatus}`);
  }

  const storeSettings = await Settings.findOne().lean();
  if (!storeSettings?.codEnabled) {
    res.status(400);
    throw new Error('Cash on Delivery is currently unavailable');
  }

  order.orderStatus = 'confirmed';
  await order.save();
  res.json(order);
});

function computeWebhookEventId(webhookData, rawBody) {
  const event = webhookData.event ?? 'unknown';
  const payload = webhookData.payload ?? {};

  let entityId;
  if (event.startsWith('refund.')) {
    entityId = payload.refund?.entity?.id;
  } else if (event.startsWith('payment.') || event === 'order.paid') {
    entityId = payload.payment?.entity?.id;
  }
  if (!entityId) {
    entityId = payload.payment?.entity?.id || payload.refund?.entity?.id || payload.order?.entity?.id;
  }

  if (entityId) {
    return { eventId: `${event}_${entityId}`, entityId };
  }

  const contentHash = crypto.createHash('sha256').update(rawBody).digest('hex');
  return { eventId: `${event}_${contentHash}`, entityId: null };
}

export const razorpayWebhook = asyncHandler(async (req, res) => {
  const secret    = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = req.headers['x-razorpay-signature'];

  if (!secret) {
    logger.error('RAZORPAY_WEBHOOK_SECRET is not configured');
    return res.status(500).send('Webhook secret not configured');
  }

  const rawBody = req.body.toString('utf8');

  const isValid = Razorpay.validateWebhookSignature(rawBody, signature, secret);
  if (!isValid) {
    logger.warn('Razorpay webhook: invalid signature');
    return res.status(400).send('Invalid signature');
  }

  const webhookData = JSON.parse(rawBody);
  const event       = webhookData.event;
  const { eventId, entityId } = computeWebhookEventId(webhookData, rawBody);

  try {
    await WebhookLog.create({ eventId, event, entityId });
  } catch (err) {
    if (err.code === 11000) {
      logger.info(`Razorpay webhook duplicate, skipping: ${eventId}`);
      return res.json({ status: 'already_processed' });
    }
    throw err;
  }

  logger.info(`Razorpay webhook received: ${event}`);

  const payload = webhookData.payload;

  if (event === 'payment.captured' || event === 'order.paid') {
    const payment             = payload.payment?.entity;
    const razorpay_order_id   = payment?.order_id;
    const razorpay_payment_id = payment?.id;

    if (!razorpay_order_id) {
      return res.json({ status: 'ok' });
    }

    const order = await Order.findOneAndUpdate(
      { 'paymentResult.razorpay_order_id': razorpay_order_id, isPaid: false },
      {
        $set: {
          isPaid:      true,
          paidAt:      new Date(),
          orderStatus: 'confirmed',
          'paymentResult.razorpay_payment_id': razorpay_payment_id,
        },
      },
      { new: true }
    );

    if (order) {
      const user = await User.findById(order.user);
      if (user?.email) {
        sendOrderConfirmation(user.email, user.name, order).catch((err) =>
          logger.error(`Webhook confirmation email failed for order ${order._id}: ${err.message}`)
        );
        sendNewOrderAlert(order, user.name, user.email).catch((err) =>
          logger.error(`New-order admin alert failed in webhook for order ${order._id}: ${err.message}`)
        );
      }
      logger.info(`Order ${order._id} confirmed via webhook (${event})`);
    }
  } else if (event === 'payment.failed') {
    const payment           = payload.payment?.entity;
    const razorpay_order_id = payment?.order_id;

    if (razorpay_order_id) {
      const order = await Order.findOneAndUpdate(
        { 'paymentResult.razorpay_order_id': razorpay_order_id, orderStatus: 'pending' },
        { $set: { orderStatus: 'cancelled' } },
        { new: true }
      );
      if (order) {
        await restoreItemStock(order.orderItems);
        logger.info(`Order ${order._id} cancelled and stock restored via payment.failed webhook`);
      }
    }
  } else if (event === 'refund.processed' || event === 'refund.created') {
    const refund    = payload.refund?.entity;
    const paymentId = refund?.payment_id;

    if (refund && paymentId) {
      const order = await Order.findOneAndUpdate(
        { 'paymentResult.razorpay_payment_id': paymentId },
        {
          $set: {
            'paymentResult.refund_id':     refund.id,
            'paymentResult.refund_status': refund.status,
          },
        },
        { new: true }
      );
      if (order) {
        logger.info(`Order ${order._id} refund status synced via webhook (${event}): ${refund.status}`);

        if (event === 'refund.processed') {
          const user = await User.findById(order.user);
          if (user?.email) {
            sendRefundConfirmation(order, user.email, refund.id).catch((err) =>
              logger.error(`Webhook refund confirmation email failed for order ${order._id}: ${err.message}`)
            );
          }
        }
      } else {
        logger.warn(`Refund webhook (${event}) for payment ${paymentId} — no matching order found`);
      }
    }
  }

  res.json({ status: 'ok' });
});
