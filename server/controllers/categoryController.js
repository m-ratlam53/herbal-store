import asyncHandler from 'express-async-handler';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import cloudinary from '../config/cloudinary.js';
import slugify from 'slugify';

export const getCategories = asyncHandler(async (req, res) => {
  const [categories, counts] = await Promise.all([
    Category.find({}).sort('displayOrder').lean(),
    Product.aggregate([
      { $match: { status: 'active' } },
      { $unwind: '$categories' },
      { $group: { _id: '$categories', count: { $sum: 1 } } },
    ]),
  ]);
  const countBySlug = Object.fromEntries(counts.map(({ _id, count }) => [_id, count]));
  res.json(categories.map((c) => ({ ...c, productCount: countBySlug[c.slug] || 0 })));
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, image } = req.body;
  if (!name) {
    res.status(400);
    throw new Error('Category name is required');
  }
  const slug = slugify(name, { lower: true, strict: true });
  
  const category = await Category.create({
    name,
    slug,
    image,
    displayOrder: (await Category.countDocuments())
  });
  
  res.status(201).json(category);
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  if (req.body.name) {
    category.name = req.body.name;
    category.slug = slugify(req.body.name, { lower: true, strict: true });
  }
  
  if (req.body.image) category.image = req.body.image;
  if (req.body.displayOrder !== undefined) category.displayOrder = req.body.displayOrder;
  if (req.body.isActive !== undefined) category.isActive = req.body.isActive;

  const updated = await category.save();
  res.json(updated);
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  if (category.image?.public_id) {
    try { await cloudinary.uploader.destroy(category.image.public_id); } catch (e) {}
  }

  await category.deleteOne();
  res.json({ message: 'Category removed' });
});

export const reorderCategories = asyncHandler(async (req, res) => {
  const { categories } = req.body;
  if (!Array.isArray(categories)) {
    res.status(400);
    throw new Error('categories must be an array');
  }
  const promises = categories.map(cat =>
    Category.findByIdAndUpdate(cat._id, { displayOrder: cat.displayOrder })
  );
  await Promise.all(promises);
  res.json({ message: 'Categories reordered' });
});
