import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Blog from '../models/Blog.js';
import Coupon from '../models/Coupon.js';

dotenv.config();

const run = async () => {
  if (process.env.NODE_ENV === 'production') {
    console.error('Refusing to run the demo seed script against a production environment.');
    process.exit(1);
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminPassword) {
    console.error('Set SEED_ADMIN_PASSWORD before running the seed script (no default credential is provided).');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({ email: adminEmail });
  const admin = await User.create({
    name: 'Store Admin',
    email: adminEmail,
    password: adminPassword,
    role: 'admin',
  });
  console.log('Admin:', admin.email);

  await Product.deleteMany({});
  const products = [
    {
      name: 'Blue Pea Serenity Blend',
      description: 'A calming herbal infusion for relaxation and rejuvenation.',
      shortDescription: 'Relaxation & Rejuvenation',
      categories: ['herbal-teas'],
      images: [
        {
          url: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800',
          public_id: '',
        },
      ],
      price: 750,
      mrp: 900,
      discount: 17,
      stock: 85,
      variants: [
        { weight: '100g', price: 750, stock: 40 },
        { weight: '200g', price: 1400, stock: 30 },
      ],
      ingredients: ['Blue pea flower', 'Chamomile', 'Lemongrass'],
      benefits: ['Calms mind', 'Supports sleep'],
      howToUse: 'Steep 1 tsp in hot water for 4–5 minutes.',
      isFeatured: true,
      isBestseller: true,
      tags: ['tea', 'calm'],
      seo: { metaTitle: 'Blue Pea Serenity', metaDescription: 'Calming tea blend' },
    },
    {
      name: 'Raw Ashwagandha Root',
      description: 'Premium ashwagandha root powder for vitality.',
      shortDescription: 'Strength & Balance',
      categories: ['powders'],
      images: [
        {
          url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800',
          public_id: '',
        },
      ],
      price: 549,
      mrp: 650,
      discount: 16,
      stock: 120,
      variants: [{ weight: '200g', price: 549, stock: 120 }],
      ingredients: ['Ashwagandha root'],
      benefits: ['Adaptogenic support'],
      howToUse: 'Mix with warm milk or water.',
      isFeatured: true,
      tags: ['powder', 'adaptogen'],
    },
    {
      name: 'Turmeric Glow Elixir',
      description: 'Golden turmeric blend for daily wellness.',
      shortDescription: 'Immunity & Glow',
      categories: ['wellness'],
      images: [
        {
          url: 'https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&q=80&w=800',
          public_id: '',
        },
      ],
      price: 899,
      mrp: 899,
      discount: 0,
      stock: 60,
      variants: [{ weight: '250ml', price: 899, stock: 60 }],
      ingredients: ['Turmeric', 'Black pepper', 'Ginger'],
      benefits: ['Antioxidant rich'],
      howToUse: 'Take 15ml daily.',
      isFeatured: true,
    },
    {
      name: 'Hibiscus Bloom Tea',
      description: 'Vibrant hibiscus petals for a refreshing cup.',
      shortDescription: 'Heart & Hydration',
      categories: ['herbal-teas'],
      images: [
        {
          url: 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=800',
          public_id: '',
        },
      ],
      price: 640,
      mrp: 750,
      discount: 15,
      stock: 4,
      variants: [{ weight: '100g', price: 640, stock: 4 }],
      ingredients: ['Hibiscus'],
      benefits: ['Refreshing'],
      howToUse: 'Steep 5 minutes.',
      tags: ['low-stock'],
    },
    {
      name: 'Tulsi Green Tea',
      description: 'Pure Himalayan awakening with organic tulsi and green tea.',
      shortDescription: 'Clarity & Calm',
      categories: ['herbal-teas'],
      images: [
        {
          url: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=800',
          public_id: '',
        },
      ],
      price: 299,
      mrp: 399,
      discount: 25,
      stock: 200,
      variants: [
        { weight: '100g', price: 299, stock: 80 },
        { weight: '200g', price: 549, stock: 70 },
        { weight: '500g', price: 1299, stock: 50 },
      ],
      ingredients: ['Organic Rama Tulsi', 'Organic Krishna Tulsi', 'Whole Leaf Green Tea'],
      benefits: ['Antioxidants', 'Stress support'],
      howToUse: 'Steep 3–4 minutes at 85°C.',
      isFeatured: true,
      isBestseller: true,
      seo: { metaTitle: 'Tulsi Green Tea', metaDescription: 'Organic tulsi green tea' },
    },
  ];
  for (const p of products) {
    await Product.create(p);
  }
  console.log('Products seeded:', products.length);

  await Blog.deleteMany({});
  await Blog.create({
    title: 'The Ancient Art of Slow Maceration',
    excerpt: 'Deep dives into ethnobotanical wisdom.',
    content: '<p>Traditional maceration preserves delicate compounds...</p>',
    category: 'HERBAL TIPS',
    published: true,
  });
  await Blog.create({
    title: 'Beyond Organic: The Ethics of Sourcing',
    excerpt: 'Artisan sourcing and purity.',
    content: '<p>We partner with small farms...</p>',
    category: 'PHILOSOPHY',
    published: true,
  });
  console.log('Blog seeded');

  await Coupon.deleteMany({ code: 'NATURE10' });
  await Coupon.create({
    code: 'NATURE10',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 0,
    maxDiscount: 200,
    isActive: true,
  });
  console.log('Coupon NATURE10');

  process.exit(0);
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
