import asyncHandler from 'express-async-handler';
import SearchSettings from '../models/SearchSettings.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { audit } from '../middleware/auditLogger.js';

const DEFAULTS = {
  popularSearches: [],
  trendingSearches: [],
  synonyms: [],
  redirects: [],
};

export const getSearchSettings = asyncHandler(async (req, res) => {
  let settings = await SearchSettings.findOne();
  if (!settings) settings = DEFAULTS;
  res.json(settings);
});

export const updateSearchSettings = asyncHandler(async (req, res) => {
  const data = req.validated?.body ?? req.body;
  const previous = await SearchSettings.findOne();
  let settings;
  if (previous) {
    settings = await SearchSettings.findOneAndUpdate({}, { $set: data }, { new: true, runValidators: true });
  } else {
    settings = await SearchSettings.create(data);
  }
  await audit(req.user, 'UPDATE_SEARCH_SETTINGS', 'SearchSettings', settings._id,
    previous?.toObject() ?? null,
    settings.toObject()
  );
  res.json(settings);
});

export const resolveSearch = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  const settings = (await SearchSettings.findOne()) || DEFAULTS;

  if (!q) {
    return res.json({
      query: q,
      redirect: null,
      products: [],
      popularSearches: settings.popularSearches?.sort((a, b) => a.order - b.order) || [],
      trendingSearches: settings.trendingSearches?.sort((a, b) => a.order - b.order) || [],
    });
  }

  const lower = q.toLowerCase();

  const redirectRule = settings.redirects?.find((r) => r.query.toLowerCase() === lower);
  if (redirectRule) {
    return res.json({ query: q, redirect: redirectRule.redirectUrl, products: [] });
  }

  const sanitized = lower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const terms = new Set([sanitized]);
  settings.synonyms?.forEach((s) => {
    if (s.term.toLowerCase() === lower || s.synonyms.some((syn) => syn.toLowerCase() === lower)) {
      terms.add(s.term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      s.synonyms.forEach((syn) => terms.add(syn.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    }
  });

  const regexes = Array.from(terms).map((t) => new RegExp(t, 'i'));

  const products = await Product.aggregate([
    {
      $match: {
        status: 'active',
        $or: [
          { name: { $in: regexes } },
          { tags: { $in: regexes } },
          { categories: { $in: regexes } },
        ],
      },
    },
    {
      $addFields: {
        _relevance: {
          $switch: {
            branches: [
              { case: { $eq: [{ $toLower: '$name' }, sanitized] }, then: 3 },
              { case: { $regexMatch: { input: '$name', regex: `^${sanitized}`, options: 'i' } }, then: 2 },
              { case: { $regexMatch: { input: '$name', regex: sanitized, options: 'i' } }, then: 1 },
            ],
            default: 0,
          },
        },
      },
    },
    { $sort: { _relevance: -1, isFeatured: -1, displayPriority: -1, createdAt: -1 } },
    { $project: { _relevance: 0 } },
    { $limit: 24 },
  ]);

  let recommendedProducts = [];
  let recommendedCategories = [];
  if (products.length === 0) {
    [recommendedProducts, recommendedCategories] = await Promise.all([
      Product.find({ status: 'active', isBestseller: true }).limit(8),
      Category.find({}).limit(6),
    ]);
  }

  res.json({
    query: q,
    redirect: null,
    products,
    recommendedProducts,
    recommendedCategories,
  });
});
