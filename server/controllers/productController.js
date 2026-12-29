import asyncHandler from 'express-async-handler';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { APIFeatures } from '../utils/apiFeatures.js';
import cloudinary from '../config/cloudinary.js';
import slugify from 'slugify';
import { audit } from '../middleware/auditLogger.js';

const SORT_MAP = {
  price_asc:  'price',
  price_desc: '-price',
  newest:     '-createdAt',
  rating:     '-ratings -numReviews',
};
const DEFAULT_SORT = '-isFeatured -displayPriority -createdAt';

export const getProducts = asyncHandler(async (req, res) => {
  const isAdmin = req.user?.role === 'admin';
  const status  = isAdmin ? req.query.status : undefined;
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  const baseFilter = {};

  if (status && status !== 'all') {
    baseFilter.status = status;
  } else if (!status) {
    baseFilter.status = 'active';
  }

  if (category) {
    if (category === 'best-sellers') {
      baseFilter.isBestseller = true;
    } else if (category === 'new-arrivals') {
    } else if (category === 'gift-sets') {
      baseFilter.tags = { $in: ['gift', 'gift-set'] };
    } else {
      baseFilter.categories = category;
    }
  }

  const explicitSort = SORT_MAP[req.query.sort];
  const kw = typeof req.query.keyword === 'string'
    ? req.query.keyword.replace(/[^a-zA-Z0-9À-ɏ\s'\-]/g, '').trim()
    : '';

  if (kw) {
    const page  = Number(req.query.page)  || 1;
    const limit = Number(req.query.limit) || 12;
    const fieldsParam = typeof req.query.fields === 'string' ? req.query.fields.split(',') : null;

    const pipeline = [
      {
        $match: {
          ...baseFilter,
          $or: [
            { name:        { $regex: kw, $options: 'i' } },
            { description: { $regex: kw, $options: 'i' } },
          ],
        },
      },
      {
        $addFields: {
          _relevance: {
            $switch: {
              branches: [
                { case: { $eq: [{ $toLower: '$name' }, kw.toLowerCase()] }, then: 3 },
                { case: { $regexMatch: { input: '$name', regex: `^${kw}`, options: 'i' } }, then: 2 },
                { case: { $regexMatch: { input: '$name', regex: kw, options: 'i' } }, then: 1 },
              ],
              default: 0,
            },
          },
        },
      },
      {
        $sort: explicitSort
          ? Object.fromEntries(explicitSort.split(' ').map((f) => (f.startsWith('-') ? [f.slice(1), -1] : [f, 1])))
          : { _relevance: -1, isFeatured: -1, displayPriority: -1, createdAt: -1 },
      },
      fieldsParam
        ? { $project: Object.fromEntries(fieldsParam.map((f) => [f, 1])) }
        : { $project: { _relevance: 0 } },
      {
        $facet: {
          data:  [{ $skip: (page - 1) * limit }, { $limit: limit }],
          total: [{ $count: 'count' }],
        },
      },
    ];

    const [result] = await Product.aggregate(pipeline);
    return res.json({
      products: result.data,
      page,
      limit,
      total: result.total[0]?.count || 0,
    });
  }

  let q      = Product.find(baseFilter);
  const countQ = Product.find(baseFilter);

  const features = new APIFeatures(q, req.query).limitFields().paginate();
  features.query = features.query.sort(explicitSort || DEFAULT_SORT);

  const [products, total] = await Promise.all([
    features.query,
    countQ.countDocuments(),
  ]);

  res.json({ products, page: features.page, limit: features.limit, total });
});

export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, status: 'active' });
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.json(product);
});

export const bulkActionProducts = asyncHandler(async (req, res) => {
  const { ids, action } = req.body;
  if (!ids || !ids.length) {
    res.status(400);
    throw new Error('No product IDs provided');
  }

  switch (action) {
    case 'delete':
      for (const id of ids) {
        const product = await Product.findById(id);
        if (product) {
          if (product.images?.length) {
            for (const img of product.images) {
              if (img.public_id) {
                try { await cloudinary.uploader.destroy(img.public_id); } catch (e) {}
              }
            }
          }
          await product.deleteOne();
        }
      }
      return res.json({ message: 'Products deleted' });
    case 'feature':
      await Product.updateMany({ _id: { $in: ids } }, { isFeatured: true });
      return res.json({ message: 'Products marked as featured' });
    case 'unfeature':
      await Product.updateMany({ _id: { $in: ids } }, { isFeatured: false });
      return res.json({ message: 'Products removed from featured' });
    case 'activate':
      await Product.updateMany({ _id: { $in: ids } }, { status: 'active' });
      return res.json({ message: 'Products activated' });
    case 'deactivate':
      await Product.updateMany({ _id: { $in: ids } }, { status: 'draft' });
      return res.json({ message: 'Products set to draft' });
    default:
      res.status(400);
      throw new Error('Invalid bulk action');
  }
});

export const getFeatured = asyncHandler(async (req, res) => {
  const products = await Product.find({ isFeatured: true, status: 'active' })
    .sort('-displayPriority -createdAt');
  res.json(products);
});

export const getRelated = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, status: 'active' }).select('categories tags _id');
  if (!product) return res.json([]);

  const related = await Product.find({
    status: 'active',
    _id: { $ne: product._id },
    $or: [
      { categories: { $in: product.categories } },
      ...(product.tags?.length ? [{ tags: { $in: product.tags } }] : []),
    ],
  })
    .sort('-ratings -numReviews')
    .limit(6)
    .select('name slug images price mrp variants ratings numReviews categories');

  res.json(related);
});

export const getFrequentlyBoughtTogether = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, status: 'active' }).select('categories tags _id');
  if (!product) return res.json([]);

  const coOccurrence = await Order.aggregate([
    { $match: { 'orderItems.product': product._id, orderStatus: 'delivered' } },
    { $unwind: '$orderItems' },
    { $match: { 'orderItems.product': { $ne: product._id } } },
    { $group: { _id: '$orderItems.product', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 3 },
  ]);

  let companions = [];
  if (coOccurrence.length > 0) {
    const ids = coOccurrence.map((c) => c._id);
    companions = await Product.find({ _id: { $in: ids }, status: 'active' })
      .select('name slug images price mrp variants ratings numReviews category');
    companions.sort((a, b) => {
      const ia = ids.findIndex((id) => id.equals(a._id));
      const ib = ids.findIndex((id) => id.equals(b._id));
      return ia - ib;
    });
  }

  if (companions.length < 2) {
    companions = await Product.find({
      status: 'active',
      _id: { $ne: product._id },
      $or: [
        { categories: { $in: product.categories } },
        ...(product.tags?.length ? [{ tags: { $in: product.tags } }] : []),
      ],
    })
      .sort('-ratings -numReviews')
      .limit(3)
      .select('name slug images price mrp variants ratings numReviews categories');
  }

  res.json(companions.slice(0, 3));
});

export const createProduct = asyncHandler(async (req, res) => {
  const data = req.body;
  if (!data.slug && data.name) {
    data.slug = slugify(data.name, { lower: true, strict: true });
  }
  const product = await Product.create(data);
  await audit(req.user, 'CREATE_PRODUCT', 'Product', product._id, null, product.toObject());
  res.status(201).json(product);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  const previous = product.toObject();
  const { slug: _ignoredSlug, ...updateData } = req.body;
  Object.assign(product, updateData);
  if (req.body.name) {
    product.slug = slugify(req.body.name, { lower: true, strict: true });
  }
  await product.save();
  await audit(req.user, 'UPDATE_PRODUCT', 'Product', product._id, previous, product.toObject());
  res.json(product);
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  const snapshot = product.toObject();
  if (product.images?.length) {
    for (const img of product.images) {
      if (img.public_id) {
        try {
          await cloudinary.uploader.destroy(img.public_id);
        } catch {
        }
      }
    }
  }
  await product.deleteOne();
  await audit(req.user, 'DELETE_PRODUCT', 'Product', snapshot._id, snapshot, null);
  res.json({ message: 'Product removed' });
});

export const uploadProductImages = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  if (!req.files?.length) {
    res.status(400);
    throw new Error('No files');
  }
  const uploads = [];
  for (const file of req.files) {
    const b64 = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
    const result = await cloudinary.uploader.upload(b64, {
      folder: 'herbstore/products',
      transformation: [
        { width: 1200, height: 1200, crop: 'limit' },
        { quality: 'auto', fetch_format: 'auto' },
      ],
    });
    uploads.push({ url: result.secure_url, public_id: result.public_id });
  }
  product.images = [...(product.images || []), ...uploads];
  await product.save();
  res.json(product);
});

export const deleteProductImage = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  const img = product.images.id(req.params.imgId);
  if (!img) {
    res.status(404);
    throw new Error('Image not found');
  }
  if (img.public_id) {
    await cloudinary.uploader.destroy(img.public_id);
  }
  product.images.pull(req.params.imgId);
  await product.save();
  res.json(product);
});
