import api from './axios';

export const checkCanRate = (productId) => api.get(`/ratings/can-rate/${productId}`);
export const createRating = (data) => api.post('/ratings', data);
export const getProductRatings = (productId, params) => api.get(`/ratings/product/${productId}`, { params });
export const getUserRatings = (params) => api.get('/ratings/user', { params });
