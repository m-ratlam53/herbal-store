import asyncHandler from 'express-async-handler';
import Blog from '../models/Blog.js';
import { APIFeatures } from '../utils/apiFeatures.js';
import slugify from 'slugify';
import { audit } from '../middleware/auditLogger.js';

export const getPosts = asyncHandler(async (req, res) => {
  let q = Blog.find({ published: true });
  const features = new APIFeatures(q, req.query).sort().paginate();
  const posts = await features.query;
  const total = await Blog.countDocuments({ published: true });
  res.json({ posts, page: features.page, limit: features.limit, total });
});

export const getAllPosts = asyncHandler(async (req, res) => {
  let q = Blog.find({});
  const features = new APIFeatures(q, req.query).sort().paginate();
  const posts = await features.query;
  const total = await Blog.countDocuments({});
  res.json({ posts, page: features.page, limit: features.limit, total });
});

export const getPostBySlug = asyncHandler(async (req, res) => {
  const post = await Blog.findOne({ slug: req.params.slug, published: true });
  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }
  res.json(post);
});

export const createPost = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  if (data.title && !data.slug) {
    data.slug = slugify(data.title, { lower: true, strict: true });
  }
  const post = await Blog.create(data);
  await audit(req.user, 'CREATE_BLOG_POST', 'Blog', post._id, null, post.toObject());
  res.status(201).json(post);
});

export const updatePost = asyncHandler(async (req, res) => {
  const post = await Blog.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }
  const previous = post.toObject();
  Object.assign(post, req.body);
  if (req.body.title) {
    post.slug = slugify(req.body.title, { lower: true, strict: true });
  }
  await post.save();
  await audit(req.user, 'UPDATE_BLOG_POST', 'Blog', post._id, previous, post.toObject());
  res.json(post);
});

export const deletePost = asyncHandler(async (req, res) => {
  const post = await Blog.findByIdAndDelete(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }
  await audit(req.user, 'DELETE_BLOG_POST', 'Blog', post._id, post.toObject(), null);
  res.json({ message: 'Deleted' });
});
