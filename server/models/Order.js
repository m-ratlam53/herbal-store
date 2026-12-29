import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderItems: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        name: String,
        image: String,
        quantity: Number,
        variant: String,
        price: Number,
      },
    ],
    shippingAddress: {
      fullName: String,
      phone: String,
      line1: String,
      line2: String,
      city: String,
      state: String,
      pincode: String,
    },
    paymentMethod: {
      type: String,
      enum: ['razorpay', 'cod'],
      required: true,
    },
    paymentResult: {
      razorpay_order_id: String,
      razorpay_payment_id: String,
      razorpay_signature: String,
      refund_id: String,
      refund_status: String,
      refund_error: String,
    },
    idempotencyKey: { type: String, index: true, unique: true, sparse: true },
    coupon: { type: mongoose.Schema.Types.ObjectId, ref: 'Coupon' },
    subtotal: Number,
    discountAmount: Number,
    deliveryCharge: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    isPaid: { type: Boolean, default: false },
    paidAt: Date,
    orderStatus: {
      type: String,
      enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    trackingNumber: String,
    deliveredAt: Date,
  },
  { timestamps: true }
);

orderSchema.index({ user: 1 });
orderSchema.index({ orderStatus: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ 'paymentResult.razorpay_order_id': 1 });
orderSchema.index({ isPaid: 1, createdAt: -1 });

const Order = mongoose.model('Order', orderSchema);
export default Order;
