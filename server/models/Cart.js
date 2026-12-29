import mongoose from 'mongoose';

const cartSchema = new mongoose.Schema(
  {
    user:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    email:        { type: String, required: true },
    items:        [
      {
        productId: mongoose.Schema.Types.ObjectId,
        name:      String,
        price:     Number,
        qty:       Number,
        image:     String,
        variant:   String,
      },
    ],
    totalValue:   { type: Number, default: 0 },
    lastActivity: { type: Date,   default: Date.now },
    reminder1Sent: { type: Boolean, default: false },
    reminder2Sent: { type: Boolean, default: false },
    reminder1At:   Date,
    reminder2At:   Date,
    convertedAt:   Date,
  },
  { timestamps: true }
);

cartSchema.index({ lastActivity: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });
cartSchema.index({ user: 1 }, { unique: true });
cartSchema.index({ lastActivity: 1, reminder1Sent: 1, convertedAt: 1 });

const Cart = mongoose.model('Cart', cartSchema);
export default Cart;
