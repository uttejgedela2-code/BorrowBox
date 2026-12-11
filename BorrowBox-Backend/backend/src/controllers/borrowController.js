const borrowService = require('../services/borrowService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const createRequest = asyncHandler(async (req, res) => {
  const request = await borrowService.createRequest(req.user._id, req.body);
  sendSuccess(res, request, 'Borrow request sent', 201);
});

const getSent = asyncHandler(async (req, res) => {
  const requests = await borrowService.getSentRequests(req.user._id, req.query.status);
  sendSuccess(res, requests, 'Sent requests fetched');
});

const getReceived = asyncHandler(async (req, res) => {
  const requests = await borrowService.getReceivedRequests(req.user._id, req.query.status);
  sendSuccess(res, requests, 'Received requests fetched');
});

const getDashboard = asyncHandler(async (req, res) => {
  const stats = await borrowService.getDashboardStats(req.user._id);
  sendSuccess(res, stats, 'Dashboard stats fetched');
});

const approve = asyncHandler(async (req, res) => {
  const request = await borrowService.approveRequest(req.params.id, req.user._id);
  sendSuccess(res, request, 'Request approved');
});

const reject = asyncHandler(async (req, res) => {
  const request = await borrowService.rejectRequest(req.params.id, req.user._id);
  sendSuccess(res, request, 'Request rejected');
});

const cancel = asyncHandler(async (req, res) => {
  const request = await borrowService.cancelRequest(req.params.id, req.user._id);
  sendSuccess(res, request, 'Request cancelled');
});

const confirmReturn = asyncHandler(async (req, res) => {
  const request = await borrowService.confirmReturn(req.params.id, req.user._id);
  sendSuccess(res, request, 'Return confirmed');
});

module.exports = { createRequest, getSent, getReceived, getDashboard, approve, reject, cancel, confirmReturn };
