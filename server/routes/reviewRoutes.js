import express from 'express';
import {
  getReviewsForProduct,
  createReview,
  updateReview,
  deleteReview,
} from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate, createReviewSchema } from '../middleware/validators.js';
import { createReviewLimiter } from '../middleware/rateLimiter.js';
import { upload, verifyFileContent } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/product/:productId', getReviewsForProduct);
router.post(
  '/product/:productId',
  protect,
  createReviewLimiter,
  upload.array('photos', 3),
  verifyFileContent,
  validate(createReviewSchema),
  createReview
);
router.put('/:id', protect, updateReview);
router.delete('/:id', protect, deleteReview);

export default router;
