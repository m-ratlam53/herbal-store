import api from './api.js';

export const getSearchSettings = () => api.get('/api/search/settings');
export const resolveSearch = (q) => api.get('/api/search', { params: { q } });
