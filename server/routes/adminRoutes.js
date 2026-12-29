import express from 'express';
import {
  dashboard,
  customers,
  inventory,
  exportOrdersCSV,
  exportProductsCSV,
  exportCustomersCSV,
  getAuditLogs,
} from '../controllers/adminController.js';
import { getAnalytics } from '../controllers/analyticsController.js';
import { updateSiteContent } from '../controllers/siteContentController.js';
import { updateSettings } from '../controllers/settingsController.js';
import { updateAboutContent } from '../controllers/aboutContentController.js';
import { updateSearchSettings } from '../controllers/searchController.js';
import {
  createCategory,
  updateCategory,
  deleteCategory,
  reorderCategories,
} from '../controllers/categoryController.js';
import { getMedia, uploadMedia, updateMedia, deleteMedia } from '../controllers/mediaController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import {
  validate,
  updateSettingsSchema,
  updateSiteContentSchema,
  updateAboutContentSchema,
  updateSearchSettingsSchema,
} from '../middleware/validators.js';
import { upload, verifyFileContent } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect, adminOnly);

router.get('/dashboard',    dashboard);
router.get('/analytics',    getAnalytics);
router.get('/customers',    customers);
router.get('/inventory',    inventory);
router.put('/site-content',    validate(updateSiteContentSchema), updateSiteContent);
router.put('/settings',        validate(updateSettingsSchema), updateSettings);
router.put('/about-content',   validate(updateAboutContentSchema), updateAboutContent);
router.put('/search-settings', validate(updateSearchSettingsSchema), updateSearchSettings);

router.get('/audit-logs',   getAuditLogs);

router.post('/categories',           createCategory);
router.put('/categories/reorder',    reorderCategories);
router.put('/categories/:id',        updateCategory);
router.delete('/categories/:id',     deleteCategory);

router.get('/media',                 getMedia);
router.post('/media/upload',         upload.single('image'), verifyFileContent, uploadMedia);
router.put('/media/:id',             updateMedia);
router.delete('/media/:public_id(*)', deleteMedia);

router.get('/export/orders',    exportOrdersCSV);
router.get('/export/products',  exportProductsCSV);
router.get('/export/customers', exportCustomersCSV);

export default router;
