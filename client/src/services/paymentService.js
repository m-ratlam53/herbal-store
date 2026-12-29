import api from './api.js';

export const createRazorpayOrder = (orderId) =>
  api.post('/api/payment/create-order', { orderId });
export const verifyPayment = (payload) => api.post('/api/payment/verify', payload);
export const confirmCod    = (orderId) => api.post('/api/payment/cod', { orderId });
