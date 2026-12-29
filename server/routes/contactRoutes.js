import express from 'express';
import {
  submitContact,
  getContacts,
  getContact,
  markContactAsRead,
  deleteContact,
  getUnreadCount,
} from '../controllers/contactController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import { validate, createContactSchema } from '../middleware/validators.js';
import { contactLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/', contactLimiter, validate(createContactSchema), submitContact);

router.get('/unread-count', protect, adminOnly, getUnreadCount);
router.get('/', protect, adminOnly, getContacts);
router.get('/:id', protect, adminOnly, getContact);
router.put('/:id/read', protect, adminOnly, markContactAsRead);
router.delete('/:id', protect, adminOnly, deleteContact);

export default router;