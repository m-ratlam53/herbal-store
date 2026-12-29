import asyncHandler from 'express-async-handler';
import crypto from 'crypto';
import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';
import {
  sendResetEmail,
  sendVerificationEmail,
} from '../utils/sendEmail.js';
import logger from '../utils/logger.js';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';


const maskEmail = (email) => {
  if (typeof email !== 'string' || !email.includes('@')) return '[REDACTED]';
  const [local, domain] = email.split('@');
  return `${local.slice(0, 2)}***@${domain}`;
};


const cookieOpts = () => ({
  httpOnly: true,
  secure:   process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge:   7 * 24 * 60 * 60 * 1000,
});


export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const exists = await User.findOne({ email });
  if (exists) {
    res.status(400);
    throw new Error('User already exists');
  }

  const rawToken    = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

  const user = await User.create({
    name,
    email,
    password,
    emailVerifyToken:  hashedToken,
    emailVerifyExpire: Date.now() + 24 * 60 * 60 * 1000,
    emailVerified:     false,
  });

  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${rawToken}`;
  sendVerificationEmail(user.email, user.name, verifyUrl).catch((emailErr) => {
    logger.error(`Verification email failed for ${maskEmail(user.email)}: ${emailErr.message}`);
  });

  const token = generateToken(user._id);
  res.cookie('token', token, cookieOpts());
  res.status(201).json({
    _id:           user._id,
    name:          user.name,
    email:         user.email,
    role:          user.role,
    avatar:        user.avatar,
    emailVerified: user.emailVerified,
    token,
  });
});


export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    logger.warn(`Login failed — unknown email: ${maskEmail(email)} from ${req.ip}`);
    res.status(401);
    throw new Error('Invalid email or password');
  }

  if (user.isLocked) {
    const minutesLeft = Math.ceil((user.lockUntil - Date.now()) / 60000);
    logger.warn(`Login blocked — account locked: ${maskEmail(email)} (${minutesLeft}min remaining) from ${req.ip}`);
    res.status(423);
    throw new Error(`Account temporarily locked. Try again in ${minutesLeft} minute${minutesLeft !== 1 ? 's' : ''}.`);
  }

  const passwordMatch = await user.matchPassword(password);

  if (!passwordMatch) {
    await user.incrementLoginAttempts();
    const attemptsAfter = user.loginAttempts + 1;
    logger.warn(`Login failed — wrong password: ${maskEmail(email)}, attempt ${attemptsAfter} from ${req.ip}`);
    res.status(401);
    throw new Error('Invalid email or password');
  }

  await user.resetLoginAttempts();

  const token = generateToken(user._id);
  res.cookie('token', token, cookieOpts());
  logger.info(`Login success: ${maskEmail(email)} from ${req.ip}`);
  res.json({
    _id:           user._id,
    name:          user.name,
    email:         user.email,
    role:          user.role,
    avatar:        user.avatar,
    emailVerified: user.emailVerified,
    token,
  });
});


export const logout = asyncHandler(async (req, res) => {
  res.cookie('token', '', { ...cookieOpts(), maxAge: 0 });
  res.json({ message: 'Logged out' });
});


export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  const { emailVerifyToken: _evt, emailVerifyExpire: _eve,
          resetPasswordToken: _rpt, resetPasswordExpire: _rpe,
          loginAttempts: _la, lockUntil: _lu, ...safeUser } = user.toObject();
  res.json(safeUser);
});


export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user) {
    user.name  = req.body.name   || user.name;
    user.phone = req.body.phone  ?? user.phone;
    user.avatar = req.body.avatar ?? user.avatar;
    if (req.body.email && req.body.email !== user.email) {
      const taken = await User.findOne({ email: req.body.email });
      if (taken) {
        res.status(400);
        throw new Error('Email already in use');
      }
      user.email         = req.body.email;
      user.emailVerified = false;

      const rawToken    = crypto.randomBytes(32).toString('hex');
      const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
      user.emailVerifyToken  = hashedToken;
      user.emailVerifyExpire = Date.now() + 24 * 60 * 60 * 1000;

      const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${rawToken}`;
      sendVerificationEmail(user.email, user.name, verifyUrl).catch((emailErr) => {
        logger.error(`Re-verification email failed for ${maskEmail(user.email)}: ${emailErr.message}`);
      });
    }
    const updated = await user.save();
    const { password: _pw, emailVerifyToken: _evt, emailVerifyExpire: _eve,
            resetPasswordToken: _rpt, resetPasswordExpire: _rpe,
            loginAttempts: _la, lockUntil: _lu, ...safeUser } = updated.toObject();
    res.json(safeUser);
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});


export const updatePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const { currentPassword, newPassword } = req.body;
  if (!user || !(await user.matchPassword(currentPassword))) {
    res.status(400);
    throw new Error('Current password incorrect');
  }
  user.password = newPassword;
  await user.save();
  const token = generateToken(user._id);
  res.cookie('token', token, cookieOpts());
  res.json({ message: 'Password updated', token });
});


export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return res.json({ message: 'If that email is registered, a reset link has been sent.' });
  }

  const resetToken  = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken  = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.resetPasswordExpire = Date.now() + 30 * 60 * 1000;
  await user.save();

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  try {
    await sendResetEmail(user.email, resetUrl);
  } catch {
    user.resetPasswordToken  = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();
    res.status(503);
    throw new Error('We could not send the reset email right now. Please try again in a few minutes.');
  }
  res.json({ message: 'If that email is registered, a reset link has been sent.' });
});


export const resetPassword = asyncHandler(async (req, res) => {
  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken:  hashed,
    resetPasswordExpire: { $gt: Date.now() },
  });
  if (!user) {
    res.status(400);
    throw new Error('Invalid or expired reset token');
  }
  user.password            = req.body.newPassword || req.body.password;
  user.resetPasswordToken  = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();
  res.json({ message: 'Password reset successful' });
});


export const verifyEmail = asyncHandler(async (req, res) => {
  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    emailVerifyToken:  hashed,
    emailVerifyExpire: { $gt: Date.now() },
  });
  if (!user) {
    res.status(400);
    throw new Error('Email verification link is invalid or has expired');
  }
  user.emailVerified     = true;
  user.emailVerifyToken  = undefined;
  user.emailVerifyExpire = undefined;
  await user.save();
  res.json({ message: 'Email verified successfully' });
});


export const getAddresses = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('addresses');
  res.json(user?.addresses || []);
});

export const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  const { label, fullName, phone, line1, line2, city, state, pincode, isDefault } = req.body;

  if (isDefault) {
    user.addresses = user.addresses.map((addr) => ({ ...addr.toObject(), isDefault: false }));
  }
  user.addresses.push({
    label:     label || 'Home',
    fullName,
    phone,
    line1,
    line2:     line2 || '',
    city,
    state,
    pincode,
    isDefault: isDefault || false,
  });
  await user.save();
  res.status(201).json(user.addresses);
});

export const updateAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  const addressIndex = user.addresses.findIndex(
    (addr) => addr._id.toString() === req.params.id
  );
  if (addressIndex === -1) {
    res.status(404);
    throw new Error('Address not found');
  }
  const { label, fullName, phone, line1, line2, city, state, pincode, isDefault } = req.body;

  if (isDefault) {
    user.addresses = user.addresses.map((addr) => ({ ...addr.toObject(), isDefault: false }));
  }
  user.addresses[addressIndex] = {
    ...user.addresses[addressIndex].toObject(),
    label:     label     || user.addresses[addressIndex].label,
    fullName:  fullName  || user.addresses[addressIndex].fullName,
    phone:     phone     || user.addresses[addressIndex].phone,
    line1:     line1     || user.addresses[addressIndex].line1,
    line2:     line2 !== undefined ? line2 : user.addresses[addressIndex].line2,
    city:      city      || user.addresses[addressIndex].city,
    state:     state     || user.addresses[addressIndex].state,
    pincode:   pincode   || user.addresses[addressIndex].pincode,
    isDefault: isDefault !== undefined ? isDefault : user.addresses[addressIndex].isDefault,
  };
  await user.save();
  res.json(user.addresses);
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  const initialLength = user.addresses.length;
  user.addresses = user.addresses.filter(
    (addr) => addr._id.toString() !== req.params.id
  );
  if (user.addresses.length === initialLength) {
    res.status(404);
    throw new Error('Address not found');
  }
  await user.save();
  res.json({ message: 'Address removed', addresses: user.addresses });
});


export const deleteAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const { password } = req.body;
  if (!password || !(await user.matchPassword(password))) {
    res.status(400);
    throw new Error('Password incorrect');
  }

  await Order.updateMany(
    { user: user._id },
    {
      $set: {
        'shippingAddress.fullName': 'Deleted user',
        'shippingAddress.phone': '',
        'shippingAddress.line1': '',
        'shippingAddress.line2': '',
        'shippingAddress.city': '',
        'shippingAddress.state': '',
        'shippingAddress.pincode': '',
      },
    }
  );

  await Cart.deleteOne({ user: user._id });

  await user.deleteOne();

  logger.info(`Account deleted: user ${user._id}`);
  res.cookie('token', '', { ...cookieOpts(), maxAge: 0 });
  res.json({ message: 'Account and personal data deleted' });
});
