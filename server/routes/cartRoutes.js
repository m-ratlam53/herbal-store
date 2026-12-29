import express from 'express';
import asyncHandler from 'express-async-handler';
import Cart from '../models/Cart.js';
import User from '../models/User.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/sync', protect, asyncHandler(async (req, res) => {
  const { items } = req.body;

  if (!Array.isArray(items)) {
    res.status(400);
    throw new Error('items must be an array');
  }

  const user = await User.findById(req.user._id).select('email');

  if (items.length === 0) {
    await Cart.deleteOne({ user: req.user._id });
    return res.json({ ok: true, cleared: true });
  }

  const totalValue = items.reduce((acc, i) => acc + (i.price || 0) * (i.quantity || i.qty || 1), 0);

  await Cart.findOneAndUpdate(
    { user: req.user._id },
    {
      email:        user.email,
      items:        items.map((i) => ({
        productId: i._id,
        name:      i.name,
        price:     i.price,
        qty:       i.quantity || i.qty || 1,
        image:     i.image,
        variant:   i.variant,
      })),
      totalValue,
      lastActivity: new Date(),
      reminder1Sent: false,
      reminder2Sent: false,
      reminder1At:   null,
      reminder2At:   null,
      convertedAt:   null,
    },
    { upsert: true, new: true }
  );

  res.json({ ok: true, totalValue });
}));

router.post('/converted', protect, asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate(
    { user: req.user._id },
    { convertedAt: new Date() }
  );
  res.json({ ok: true });
}));

export default router;
