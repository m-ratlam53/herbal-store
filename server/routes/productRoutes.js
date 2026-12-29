import express from 'express';
import {
  getProducts,
  getProductBySlug,
  getFeatured,
  getRelated,
  getFrequentlyBoughtTogether,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
  deleteProductImage,
  bulkActionProducts,
} from '../controllers/productController.js';
import { protect, adminOnly, optionalAuth } from '../middleware/authMiddleware.js';
import { upload, verifyFileContent } from '../middleware/uploadMiddleware.js';
import { validate, createProductSchema, updateProductSchema } from '../middleware/validators.js';
import { adminLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.get('/featured', getFeatured);
router.get('/', optionalAuth, getProducts);
router.get('/:slug/related', getRelated);
router.get('/:slug/frequently-bought-together', getFrequentlyBoughtTogether);
router.get('/:slug', getProductBySlug);

router.post('/bulk-action', protect, adminOnly, adminLimiter, bulkActionProducts);
router.post('/', protect, adminOnly, validate(createProductSchema), createProduct);
router.put('/:id', protect, adminOnly, validate(updateProductSchema), updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);
router.post('/:id/images', protect, adminOnly, upload.array('images', 10), verifyFileContent, uploadProductImages);
router.delete('/:id/images/:imgId', protect, adminOnly, deleteProductImage);

export default router;
