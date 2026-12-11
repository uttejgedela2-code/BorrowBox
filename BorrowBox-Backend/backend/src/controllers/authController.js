const authService = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  sendSuccess(res, result, 'Registration successful', 201);
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  sendSuccess(res, result, 'Login successful');
});

const getMe = asyncHandler(async (req, res) => {
  const profile = await authService.getProfile(req.user._id);
  sendSuccess(res, profile, 'Profile fetched');
});

const updateMe = asyncHandler(async (req, res) => {
  const profile = await authService.updateProfile(req.user._id, req.body);
  sendSuccess(res, profile, 'Profile updated');
});

module.exports = { register, login, getMe, updateMe };
