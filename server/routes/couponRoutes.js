import express from 'express';
import {
  applyCoupon,
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} from '../controllers/couponController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import { validate, createCouponSchema, updateCouponSchema } from '../middleware/validators.js';
import { couponLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/apply', protect, couponLimiter, applyCoupon);

router.get('/',    protect, adminOnly, getCoupons);
router.post('/',   protect, adminOnly, validate(createCouponSchema), createCoupon);
router.put('/:id', protect, adminOnly, validate(updateCouponSchema), updateCoupon);
router.delete('/:id', protect, adminOnly, deleteCoupon);

export default router;
