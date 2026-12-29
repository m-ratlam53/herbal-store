import express from 'express';
import {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  updatePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  deleteAccount,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import {
  validate,
  registerSchema,
  loginSchema,
  resetPasswordSchema,
  forgotPasswordSchema,
  updateProfileSchema,
} from '../middleware/validators.js';
import { authLimiter, registerLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/register',       registerLimiter, validate(registerSchema), register);
router.post('/login',          authLimiter, validate(loginSchema),    login);
router.post('/logout',         logout);
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), forgotPassword);
router.put('/reset-password/:token', validate(resetPasswordSchema), resetPassword);

router.get('/verify-email/:token', verifyEmail);

router.get('/me',            protect, getMe);
router.put('/me/update',     protect, validate(updateProfileSchema), updateProfile);
router.put('/me/password',   protect, updatePassword);
router.delete('/me',         protect, deleteAccount);

router.get('/addresses',       protect, getAddresses);
router.post('/addresses',      protect, addAddress);
router.put('/addresses/:id',   protect, updateAddress);
router.delete('/addresses/:id', protect, deleteAddress);


export default router;
