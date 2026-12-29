import asyncHandler from 'express-async-handler';
import Coupon from '../models/Coupon.js';
import { audit } from '../middleware/auditLogger.js';

export const applyCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal } = req.body;
  if (!code || subtotal == null) {
    res.status(400);
    throw new Error('Code and subtotal required');
  }
  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
  if (!coupon) {
    res.status(400);
    throw new Error('Invalid coupon');
  }
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    res.status(400);
    throw new Error('Coupon expired');
  }
  if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
    res.status(400);
    throw new Error('Minimum order not met');
  }
  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
    res.status(400);
    throw new Error('Coupon limit reached');
  }
  let discountAmount = 0;
  if (coupon.discountType === 'percentage') {
    discountAmount = (subtotal * coupon.discountValue) / 100;
    if (coupon.maxDiscount) discountAmount = Math.min(discountAmount, coupon.maxDiscount);
  } else {
    discountAmount = coupon.discountValue;
  }
  discountAmount = Math.min(discountAmount, subtotal);
  res.json({ code: coupon.code, discountAmount, discountType: coupon.discountType });
});

export const getCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find({}).sort('-createdAt');
  res.json(coupons);
});

export const createCoupon = asyncHandler(async (req, res) => {
  const data   = req.validated?.body ?? req.body;
  const coupon = await Coupon.create(data);
  await audit(req.user, 'CREATE_COUPON', 'Coupon', coupon._id, null, coupon.toObject());
  res.status(201).json(coupon);
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const data     = req.validated?.body ?? req.body;
  const previous = await Coupon.findById(req.params.id);
  const coupon   = await Coupon.findByIdAndUpdate(req.params.id, { $set: data }, { new: true, runValidators: true });
  if (!coupon) {
    res.status(404);
    throw new Error('Coupon not found');
  }
  await audit(req.user, 'UPDATE_COUPON', 'Coupon', coupon._id,
    previous?.toObject() ?? null,
    coupon.toObject()
  );
  res.json(coupon);
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) {
    res.status(404);
    throw new Error('Coupon not found');
  }
  await audit(req.user, 'DELETE_COUPON', 'Coupon', coupon._id, coupon.toObject(), null);
  res.json({ message: 'Deleted' });
});
