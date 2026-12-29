import asyncHandler from 'express-async-handler';
import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import cloudinary from '../config/cloudinary.js';


const updateProductRating = async (productId) => {
  const result = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id:       null,
        avgRating: { $avg: '$rating' },
        count:     { $sum: 1 },
      },
    },
  ]);

  if (!result.length) {
    await Product.findByIdAndUpdate(productId, { ratings: 0, numReviews: 0 });
  } else {
    await Product.findByIdAndUpdate(productId, {
      ratings:    Math.round(result[0].avgRating * 10) / 10,
      numReviews: result[0].count,
    });
  }
};


export const getReviewsForProduct = asyncHandler(async (req, res) => {
  const page  = Math.max(1, parseInt(req.query.page)  || 1);
  const limit = Math.min(50, parseInt(req.query.limit) || 10);
  const skip  = (page - 1) * limit;

  const filter = { product: req.params.productId };

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate('user', 'name avatar')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit),
    Review.countDocuments(filter),
  ]);

  res.json({ reviews, page, pages: Math.ceil(total / limit), total });
});


export const createReview = asyncHandler(async (req, res) => {
  const exists = await Review.findOne({
    product: req.params.productId,
    user:    req.user._id,
  });
  if (exists) {
    res.status(400);
    throw new Error('Already reviewed');
  }

  const verifiedOrder = await Order.findOne({
    user:                  req.user._id,
    orderStatus:           'delivered',
    'orderItems.product':  req.params.productId,
  });

  const photos = [];
  if (req.files && req.files.length > 0) {
    for (const file of req.files) {
      const b64 = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
      const result = await cloudinary.uploader.upload(b64, {
        folder:         'herbstore/reviews',
        transformation: [
          { width: 800, height: 800, crop: 'limit' },
          { quality: 'auto', fetch_format: 'auto' },
        ],
      });
      photos.push({ url: result.secure_url, public_id: result.public_id });
    }
  }

  const review = await Review.create({
    product:             req.params.productId,
    user:                req.user._id,
    rating:              req.body.rating,
    title:               req.body.title,
    comment:             req.body.comment,
    isVerifiedPurchase:  !!verifiedOrder,
    photos,
  });

  await updateProductRating(req.params.productId);
  res.status(201).json(review);
});


export const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review || review.user.toString() !== req.user._id.toString()) {
    res.status(404);
    throw new Error('Review not found');
  }

  review.rating  = req.body.rating  ?? review.rating;
  review.comment = req.body.comment ?? review.comment;
  review.title   = req.body.title   ?? review.title;
  await review.save();

  await updateProductRating(review.product);
  res.json(review);
});


export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review || review.user.toString() !== req.user._id.toString()) {
    res.status(404);
    throw new Error('Review not found');
  }

  if (review.photos && review.photos.length > 0) {
    await Promise.allSettled(
      review.photos.map((p) => cloudinary.uploader.destroy(p.public_id))
    );
  }

  const pid = review.product;
  await review.deleteOne();
  await updateProductRating(pid);
  res.json({ message: 'Review removed' });
});
