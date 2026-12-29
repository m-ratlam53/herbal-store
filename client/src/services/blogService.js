import api from './api.js';

export const getPosts = (params) => api.get('/api/blog', { params });
export const getPostBySlug = (slug) => api.get(`/api/blog/${slug}`);
