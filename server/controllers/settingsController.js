import asyncHandler from 'express-async-handler';
import Settings from '../models/Settings.js';
import { audit } from '../middleware/auditLogger.js';

export const getSettings = asyncHandler(async (req, res) => {
  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create({
      storeEmail: 'hello@example.com',
      storePhone: '910000000000',
      whatsappNumber: '910000000000',
      freeShippingThreshold: 720,
      branding: {
        primaryColor: '#2D5016'
      }
    });
  }
  res.json(settings);
});

export const updateSettings = asyncHandler(async (req, res) => {
  const data = req.validated?.body ?? req.body;

  const previous = await Settings.findOne();
  let settings;
  if (previous) {
    settings = await Settings.findOneAndUpdate({}, { $set: data }, { new: true, runValidators: true });
  } else {
    settings = await Settings.create(data);
  }
  await audit(req.user, 'UPDATE_SETTINGS', 'Settings', settings._id,
    previous?.toObject() ?? null,
    settings.toObject()
  );
  res.json(settings);
});
