import api from './api';

export const createReview = async (payload) => (await api.post('/reviews', payload)).data.data;
export const getUserReviews = async (userId) => (await api.get(`/reviews/user/${userId}`)).data.data;
