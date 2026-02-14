import api from './axios';

export const getProducts = (params) => api.get('/products', { params });
export const getProduct = (id) => api.get(`/products/${id}`);
export const addReview = (id, reviewData) => api.post(`/products/${id}/review`, reviewData);

