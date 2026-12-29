import api from './api.js';

export const getDashboard = () => api.get('/api/admin/dashboard');
export const getCustomers = () => api.get('/api/admin/customers');
export const getInventory = () => api.get('/api/admin/inventory');
export const getAllOrders = () => api.get('/api/orders');
export const updateOrderStatus = (id, orderStatus) =>
  api.put(`/api/orders/${id}/status`, { orderStatus });
export const addTracking = (id, trackingNumber) =>
  api.put(`/api/orders/${id}/tracking`, { trackingNumber });
export const bulkUpdateOrderStatus = (ids, status) =>
  api.post('/api/orders/bulk-status', { ids, status });
export const refundOrder = (id) => api.post(`/api/orders/${id}/refund`);

export const adminCreateProduct = (data) => api.post('/api/products', data);
export const adminUpdateProduct = (id, data) => api.put(`/api/products/${id}`, data);
export const adminDeleteProduct = (id) => api.delete(`/api/products/${id}`);
export const adminBulkActionProducts = (ids, action) => api.post('/api/products/bulk-action', { ids, action });
export const adminUploadImages = (id, formData) =>
  api.post(`/api/products/${id}/images`, formData, { timeout: 60000 });

export const getCoupons = () => api.get('/api/coupons');
export const createCoupon = (data) => api.post('/api/coupons', data);
export const updateCoupon = (id, data) => api.put(`/api/coupons/${id}`, data);
export const deleteCoupon = (id) => api.delete(`/api/coupons/${id}`);

export const getAllBlogPosts = (params) => api.get('/api/blog/admin/all', { params });
export const createBlogPost = (data) => api.post('/api/blog', data);
export const updateBlogPost = (id, data) => api.put(`/api/blog/${id}`, data);
export const deleteBlogPost = (id) => api.delete(`/api/blog/${id}`);

export const exportOrdersCSV = () => 
  api.get('/api/admin/export/orders', { responseType: 'blob' });
export const exportProductsCSV = () => 
  api.get('/api/admin/export/products', { responseType: 'blob' });
export const exportCustomersCSV = () => 
  api.get('/api/admin/export/customers', { responseType: 'blob' });

export const getMedia = (params) => api.get('/api/admin/media', { params });
export const uploadMedia = (formData) =>
  api.post('/api/admin/media/upload', formData);
export const updateMedia = (id, data) => api.put(`/api/admin/media/${id}`, data);
export const deleteMedia = (publicId) => api.delete(`/api/admin/media/${publicId}`);

export const getAnalytics = () => api.get('/api/admin/analytics');

export const updateSearchSettings = (data) => api.put('/api/admin/search-settings', data);
