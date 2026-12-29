import asyncHandler from 'express-async-handler';
import Newsletter from '../models/Newsletter.js';

export const subscribe = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    res.status(400);
    throw new Error('Email required');
  }
  try {
    await Newsletter.create({ email });
  } catch (e) {
    if (e.code === 11000) {
      return res.json({ message: 'Subscribed' });
    }
    throw e;
  }
  res.status(201).json({ message: 'Subscribed' });
});
