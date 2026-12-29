import api from './api.js';

export const register = (data) => api.post('/api/auth/register', data);
export const login = (data) => api.post('/api/auth/login', data);
export const logout = () => api.post('/api/auth/logout');
export const getMe = () => api.get('/api/auth/me');
export const updateProfile = (data) => api.put('/api/auth/me/update', data);
export const updatePassword = (data) => api.put('/api/auth/me/password', data);
export const deleteAccount = (password) => api.delete('/api/auth/me', { data: { password } });

export const getAddresses = () => api.get('/api/auth/addresses');
export const addAddress = (data) => api.post('/api/auth/addresses', data);
export const updateAddress = (id, data) => api.put(`/api/auth/addresses/${id}`, data);
export const deleteAddress = (id) => api.delete(`/api/auth/addresses/${id}`);
