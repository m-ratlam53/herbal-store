import api from './api.js';

export const submitContact = (data) => api.post('/api/contact', data);