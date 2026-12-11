import api from './api';

export const register = async (payload) => (await api.post('/auth/register', payload)).data.data;
export const login = async (payload) => (await api.post('/auth/login', payload)).data.data;
export const getMe = async () => (await api.get('/auth/me')).data.data;
export const updateMe = async (payload) => (await api.put('/auth/me', payload)).data.data;
