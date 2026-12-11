const reviewService = require('../services/reviewService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const createReview = asyncHandler(async (req, res) => {
  const review = await reviewService.createReview(req.user._id, req.body);
  sendSuccess(res, review, 'Review submitted', 201);
});

const getUserReviews = asyncHandler(async (req, res) => {
  const data = await reviewService.getUserReviews(req.params.userId);
  sendSuccess(res, data, 'Reviews fetched');
});

module.exports = { createReview, getUserReviews };
