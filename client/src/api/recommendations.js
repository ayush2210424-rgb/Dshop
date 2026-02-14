import api from './axios';

export const getRecommendations = (limit = 4) => api.get('/recommendations', { params: { limit } });
export const getSimilarProducts = (productId, limit = 4) => api.get(`/recommendations/similar/${productId}`, { params: { limit } });
export const getCategoryRecommendations = (categoryId, limit = 4) => api.get(`/recommendations/category/${categoryId}`, { params: { limit } });
