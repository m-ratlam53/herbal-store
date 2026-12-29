import api from './api.js';

export const createOrder = (data) => api.post('/api/orders', data);
export const getMyOrders = () => api.get('/api/orders/my-orders');
export const getOrder = (id) => api.get(`/api/orders/${id}`);
export const cancelOrder = (id) => api.put(`/api/orders/${id}/cancel`);
export const getOrderInvoice = (id) =>
  api.get(`/api/orders/${id}/invoice`, { responseType: 'blob' });
