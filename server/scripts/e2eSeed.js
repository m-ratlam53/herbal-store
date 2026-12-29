
import mongoose from 'mongoose';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Blog from '../models/Blog.js';
import Coupon from '../models/Coupon.js';
import SearchSettings from '../models/SearchSettings.js';

async function main() {
  await mongoose.connect(process.env.MONGO_URI);

  const admin = await User.create({
    name: 'E2E Admin',
    email: 'admin@e2e.test',
    password: 'AdminPass123!',
    role: 'admin',
    emailVerified: true,
  });

  const shopper = await User.create({
    name: 'E2E Shopper',
    email: 'shopper@e2e.test',
    password: 'ShopperPass123!',
    role: 'user',
    emailVerified: true,
  });

  const categories = await Category.insertMany([
    { name: 'Herbal Teas', slug: 'herbal-teas', image: { url: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&q=80&w=800' }, displayOrder: 1, isActive: true },
    { name: 'Wellness Powders', slug: 'powders', image: { url: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&q=80&w=800' }, displayOrder: 2, isActive: true },
    { name: 'Wellness Elixirs', slug: 'wellness', image: { url: 'https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&q=80&w=800' }, displayOrder: 3, isActive: true },
    { name: 'Gift Sets', slug: 'gift-sets', image: { url: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&q=80&w=800' }, displayOrder: 4, isActive: true },
  ]);

  const products = await Product.create([
    {
      name: 'Blue Pea Serenity Blend',
      description: 'A calming herbal infusion for relaxation and rejuvenation, blended with chamomile and lemongrass.',
      shortDescription: 'Relaxation & Rejuvenation',
      categories: ['herbal-teas'],
      images: [{ url: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&q=80&w=800' }],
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
      howToUse: 'Steep 1 tsp in hot water for 4-5 minutes.',
      isFeatured: true,
      isBestseller: true,
      tags: ['tea', 'calm'],
      status: 'active',
      ratings: 4.6,
      numReviews: 12,
    },
    {
      name: 'Raw Ashwagandha Root Powder',
      description: 'Premium ashwagandha root powder for vitality, sourced directly from Madhya Pradesh farms.',
      shortDescription: 'Strength & Balance',
      categories: ['powders'],
      images: [{ url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&q=80&w=800' }],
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
      status: 'active',
      ratings: 4.8,
      numReviews: 30,
    },
    {
      name: 'Turmeric Glow Elixir',
      description: 'Golden turmeric blend with black pepper and ginger for daily wellness and radiant skin.',
      shortDescription: 'Immunity & Glow',
      categories: ['wellness'],
      images: [{ url: 'https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&q=80&w=800' }],
      price: 899,
      mrp: 899,
      discount: 0,
      stock: 60,
      variants: [{ weight: '250ml', price: 899, stock: 60 }],
      ingredients: ['Turmeric', 'Black pepper', 'Ginger'],
      benefits: ['Antioxidant rich'],
      howToUse: 'Take 15ml daily.',
      isFeatured: true,
      tags: ['elixir'],
      status: 'active',
      ratings: 0,
      numReviews: 0,
    },
    {
      name: 'Hibiscus Bloom Tea',
      description: 'Vibrant hibiscus petals for a refreshing, antioxidant-rich cup any time of day.',
      shortDescription: 'Heart & Hydration',
      categories: ['herbal-teas'],
      images: [{ url: 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&q=80&w=800' }],
      price: 620,
      mrp: 750,
      discount: 17,
      stock: 0,
      variants: [{ weight: '100g', price: 620, stock: 0 }],
      ingredients: ['Hibiscus petals'],
      benefits: ['Rich in antioxidants'],
      howToUse: 'Steep 1 tbsp in hot water for 5 minutes.',
      isFeatured: false,
      tags: ['tea'],
      status: 'active',
      ratings: 4.2,
      numReviews: 5,
    },
    {
      name: 'Festive Wellness Gift Box',
      description: 'A curated gift set of our bestselling teas and powders, beautifully packaged for gifting.',
      shortDescription: 'Curated Gift Set',
      categories: ['gift-sets'],
      images: [{ url: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&q=80&w=800' }],
      price: 1999,
      mrp: 2499,
      discount: 20,
      stock: 25,
      variants: [{ weight: 'Box of 4', price: 1999, stock: 25 }],
      ingredients: ['Assorted'],
      benefits: ['Gifting'],
      howToUse: 'See individual product instructions inside.',
      isFeatured: false,
      tags: ['gift', 'gift-set'],
      status: 'active',
      ratings: 5,
      numReviews: 2,
    },
    {
      name: 'Draft Unreleased Tonic',
      description: 'An unreleased product kept in draft status — should never appear on the public storefront.',
      shortDescription: 'Not yet released',
      categories: ['wellness'],
      images: [{ url: 'https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&q=80&w=800' }],
      price: 499,
      mrp: 499,
      discount: 0,
      stock: 10,
      variants: [{ weight: '100ml', price: 499, stock: 10 }],
      status: 'draft',
    },
  ]);

  const blog = await Blog.create({
    title: 'The Ayurvedic Guide to Evening Wellness',
    excerpt: 'How to wind down naturally with herbal teas and breathwork.',
    content: '<p>Ayurveda teaches us that the evening is for grounding the body and mind. In this guide we explore three simple practices using herbal teas, gentle breathwork, and warm botanical oils to help you wind down naturally.</p>',
    category: 'HERBAL TIPS',
    author: 'Store Editor',
    published: true,
  });

  const coupon = await Coupon.create({
    code: 'WELCOME10',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 0,
    maxDiscount: 200,
    usageLimit: 1000,
    isActive: true,
  });

  await SearchSettings.create({
    popularSearches: [
      { term: 'Ashwagandha', order: 1 },
      { term: 'Herbal Tea', order: 2 },
      { term: 'Gift Sets', order: 3 },
    ],
    trendingSearches: [
      { term: 'Turmeric', order: 1 },
      { term: 'Blue Pea', order: 2 },
    ],
  });

  const result = {
    admin: { email: admin.email, password: 'AdminPass123!', id: admin._id.toString() },
    shopper: { email: shopper.email, password: 'ShopperPass123!', id: shopper._id.toString() },
    categories: categories.map((c) => ({ name: c.name, slug: c.slug })),
    products: products.map((p) => ({ _id: p._id.toString(), name: p.name, slug: p.slug, categories: p.categories, status: p.status })),
    blog: { title: blog.title, slug: blog.slug },
    coupon: { code: coupon.code },
  };

  console.log('SEED_JSON_START');
  console.log(JSON.stringify(result));
  console.log('SEED_JSON_END');

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('E2E seed failed:', err);
  process.exit(1);
});
