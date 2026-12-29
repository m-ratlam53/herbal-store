import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Category from '../models/Category.js';
import slugify from 'slugify';

dotenv.config();

const categories = [
  {
    name: 'Herbal Teas',
    slug: 'herbal-teas',
    image: {
      url: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&q=80&w=800',
      public_id: ''
    }
  },
  {
    name: 'Wellness Powders',
    slug: 'powders',
    image: {
      url: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&q=80&w=800',
      public_id: ''
    }
  },
  {
    name: 'Skincare',
    slug: 'skincare',
    image: {
      url: 'https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&q=80&w=800',
      public_id: ''
    }
  },
  {
    name: 'Hair Care',
    slug: 'hair-care',
    image: {
      url: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&q=80&w=800',
      public_id: ''
    }
  },
  {
    name: 'Supplements',
    slug: 'supplements',
    image: {
      url: 'https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&q=80&w=800',
      public_id: ''
    }
  }
];

const seedCategories = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await Category.deleteMany({});
    console.log('Cleared existing categories');

    const createdCategories = categories.map((cat, index) => ({
      ...cat,
      slug: cat.slug || slugify(cat.name, { lower: true, strict: true }),
      displayOrder: index,
      isActive: true
    }));

    await Category.insertMany(createdCategories);
    console.log('Successfully seeded categories');

    process.exit();
  } catch (error) {
    console.error('Error seeding categories:', error);
    process.exit(1);
  }
};

seedCategories();
