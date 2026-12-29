import express from 'express';
import {
  getPosts,
  getAllPosts,
  getPostBySlug,
  createPost,
  updatePost,
  deletePost,
} from '../controllers/blogController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import { validate, createBlogSchema, updateBlogSchema } from '../middleware/validators.js';

const router = express.Router();

router.get('/', getPosts);
router.get('/admin/all', protect, adminOnly, getAllPosts);
router.get('/:slug', getPostBySlug);
router.post('/', protect, adminOnly, validate(createBlogSchema), createPost);
router.put('/:id', protect, adminOnly, validate(updateBlogSchema), updatePost);
router.delete('/:id', protect, adminOnly, deletePost);

export default router;
