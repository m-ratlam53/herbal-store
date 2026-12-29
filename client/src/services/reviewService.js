import api from './api.js';

export const getReviews = (productId, params) => api.get(`/api/reviews/product/${productId}`, { params });
export const addReview = (productId, data) =>
  api.post(`/api/reviews/product/${productId}`, data);
