import express from 'express';
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import Product from '../models/Product.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('wishlist');
  const ids = user.wishlist || [];
  const products = ids.length
    ? await Product.find({ _id: { $in: ids }, status: 'active' })
        .select('name slug price mrp images ratings numReviews variants stock category')
    : [];
  res.json({ ids, products });
}));

router.post('/:productId', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('wishlist');
  const id = req.params.productId;
  const idx = user.wishlist.findIndex((x) => x.toString() === id);

  let action;
  if (idx === -1) {
    user.wishlist.push(id);
    action = 'added';
  } else {
    user.wishlist.splice(idx, 1);
    action = 'removed';
  }
  await user.save();
  res.json({ ids: user.wishlist, action });
}));

export default router;
