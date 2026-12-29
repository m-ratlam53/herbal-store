import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  getOrderInvoice,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
  addTracking,
  bulkUpdateOrderStatus,
  refundOrder,
} from '../controllers/orderController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import { validate, createOrderSchema, updateOrderStatusSchema, addTrackingSchema } from '../middleware/validators.js';
import { createOrderLimiter, adminLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/', protect, createOrderLimiter, validate(createOrderSchema), createOrder);
router.get('/my-orders', protect, getMyOrders);
router.get('/', protect, adminOnly, getAllOrders);
router.get('/:id', protect, getOrderById);
router.get('/:id/invoice', protect, getOrderInvoice);
router.put('/:id/cancel', protect, cancelOrder);
router.put('/:id/status', protect, adminOnly, adminLimiter, validate(updateOrderStatusSchema), updateOrderStatus);
router.put('/:id/tracking', protect, adminOnly, adminLimiter, validate(addTrackingSchema), addTracking);
router.post('/bulk-status', protect, adminOnly, adminLimiter, bulkUpdateOrderStatus);
router.post('/:id/refund', protect, adminOnly, adminLimiter, refundOrder);

export default router;
