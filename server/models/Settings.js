import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    storeName: { type: String, default: 'HerbStore' },
    storeEmail: { type: String, default: 'hello@example.com' },
    storePhone: { type: String, default: '+91 00000 00000' },
    whatsappNumber: { type: String, default: '910000000000' },
    freeShippingThreshold: { type: Number, default: 720 },
    codEnabled: { type: Boolean, default: false },
    standardShippingCharge: { type: Number, default: 60 },
    expressShippingCharge: { type: Number, default: 120 },
    instagramHandle: { type: String, default: 'your-handle' },
    fssaiNumber: { type: String, default: '00000000000000' },
    gstNumber: { type: String, default: '' },
    branding: {
      logo: {
        url: { type: String },
        public_id: { type: String }
      },
      primaryColor: { type: String, default: '#2D5016' }
    }
  },
  { timestamps: true }
);

const Settings = mongoose.model('Settings', settingsSchema);
export default Settings;
