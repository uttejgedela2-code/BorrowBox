import api from './api';

export const getItems = async (params = {}) => (await api.get('/items', { params })).data.data;
export const getMyItems = async () => (await api.get('/items/mine')).data.data;
export const getItem = async (id) => (await api.get(`/items/${id}`)).data.data;
export const createItem = async (payload) => (await api.post('/items', payload)).data.data;
export const updateItem = async (id, payload) => (await api.put(`/items/${id}`, payload)).data.data;
export const deleteItem = async (id) => (await api.delete(`/items/${id}`)).data;
