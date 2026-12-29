import mongoose from 'mongoose';
import slugify from 'slugify';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, unique: true },
    description: { type: String, required: true },
    shortDescription: { type: String },
    categories: {
      type: [String],
      required: true,
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: 'At least one category is required',
      },
    },
    images: [{ url: String, public_id: String }],
    price: { type: Number, required: true },
    mrp: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    variants: [
      {
        weight: String,
        price: Number,
        stock: Number,
      },
    ],
    stock: { type: Number, required: true, default: 0 },
    ingredients: [String],
    benefits: [String],
    howToUse: String,
    tags: [String],
    isFeatured: { type: Boolean, default: false },
    isBestseller: { type: Boolean, default: false },
    displayPriority: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'draft'], default: 'active' },
    ratings: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    seo: {
      metaTitle: String,
      metaDescription: String,
      keywords: [String],
    },
  },
  { timestamps: true }
);

productSchema.index({ categories: 1 });
productSchema.index({ status: 1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ isBestseller: 1 });
productSchema.index({ createdAt: -1 });

productSchema.pre('save', function (next) {
  if (!this.slug || this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

const Product = mongoose.model('Product', productSchema);
export default Product;
