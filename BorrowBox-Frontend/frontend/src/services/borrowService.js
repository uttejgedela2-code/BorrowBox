import api from './api';

export const createRequest = async (payload) => (await api.post('/borrow-requests', payload)).data.data;
export const getSent = async (status = '') => (await api.get('/borrow-requests/sent', { params: { status } })).data.data;
export const getReceived = async (status = '') => (await api.get('/borrow-requests/received', { params: { status } })).data.data;
export const getDashboard = async () => (await api.get('/borrow-requests/dashboard')).data.data;
export const approveRequest = async (id) => (await api.patch(`/borrow-requests/${id}/approve`)).data.data;
export const rejectRequest = async (id) => (await api.patch(`/borrow-requests/${id}/reject`)).data.data;
export const cancelRequest = async (id) => (await api.patch(`/borrow-requests/${id}/cancel`)).data.data;
export const confirmReturn = async (id) => (await api.patch(`/borrow-requests/${id}/return`)).data.data;
