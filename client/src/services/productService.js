import api from './api.js';

export const getProducts = (params) => api.get('/api/products', { params });
export const getProductBySlug = (slug) => api.get(`/api/products/${slug}`);
export const getFeatured = () => api.get('/api/products/featured');
