import api from './api.js';

export const applyCoupon = (code, subtotal) =>
  api.post('/api/coupons/apply', { code, subtotal });
