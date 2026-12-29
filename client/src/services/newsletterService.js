import api from './api.js';

export const subscribeNewsletter = (email) =>
  api.post('/api/newsletter/subscribe', { email });
