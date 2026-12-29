import express from 'express';
import { subscribe } from '../controllers/newsletterController.js';
import { validate, subscribeNewsletterSchema } from '../middleware/validators.js';
import { newsletterLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/subscribe', newsletterLimiter, validate(subscribeNewsletterSchema), subscribe);

export default router;
