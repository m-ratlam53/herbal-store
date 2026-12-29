import express from 'express';
import {
  createRazorpayOrder,
  verifyPayment,
  confirmCod,
  razorpayWebhook,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { webhookLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/create-order', protect, createRazorpayOrder);
router.post('/verify', protect, verifyPayment);
router.post('/cod', protect, confirmCod);
router.post('/webhook', webhookLimiter, razorpayWebhook);

export default router;
