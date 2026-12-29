import express from 'express';
import asyncHandler from 'express-async-handler';
import Order from '../models/Order.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post(
  '/seed-razorpay-order',
  protect,
  asyncHandler(async (req, res) => {
    const { orderId, razorpayOrderId, razorpayPaymentId } = req.body;
    if (!orderId || !razorpayOrderId) {
      res.status(400);
      throw new Error('orderId and razorpayOrderId are required');
    }

    const order = await Order.findById(orderId);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }
    if (order.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized');
    }

    order.paymentResult = {
      ...order.paymentResult,
      razorpay_order_id: razorpayOrderId,
      ...(razorpayPaymentId ? { razorpay_payment_id: razorpayPaymentId } : {}),
    };
    await order.save();

    res.json({ success: true });
  })
);

export default router;
