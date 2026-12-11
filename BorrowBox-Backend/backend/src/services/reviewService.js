const mongoose = require('mongoose');
const Review = require('../models/Review');
const BorrowRequest = require('../models/BorrowRequest');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { REQUEST_STATUS } = require('../config/constants');

// Average rating and number of reviews a user has received
const getReputation = async (userId) => {
  const [result] = await Review.aggregate([
    { $match: { reviewee: new mongoose.Types.ObjectId(String(userId)) } },
    { $group: { _id: '$reviewee', average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  if (!result) return { average: 0, count: 0 };
  return { average: Math.round(result.average * 10) / 10, count: result.count };
};

const createReview = async (userId, { borrowRequestId, rating, comment }) => {
  const request = await BorrowRequest.findById(borrowRequestId);
  if (!request) throw new ApiError(404, 'Borrow request not found');

  const isBorrower = request.borrower.equals(userId);
  const isOwner = request.owner.equals(userId);
  if (!isBorrower && !isOwner) {
    throw new ApiError(403, 'You can only review borrowings you took part in');
  }
  if (request.status !== REQUEST_STATUS.RETURNED) {
    throw new ApiError(400, 'You can leave a review only after the item has been returned');
  }

  const existing = await Review.findOne({ borrowRequest: request._id, reviewer: userId });
  if (existing) throw new ApiError(409, 'You have already reviewed this borrowing');

  // The borrower reviews the owner, and the owner reviews the borrower
  return Review.create({
    reviewer: userId,
    reviewee: isBorrower ? request.owner : request.borrower,
    item: request.item,
    borrowRequest: request._id,
    rating,
    comment,
  });
};

const getUserReviews = async (userId) => {
  const user = await User.findById(userId).select('name createdAt');
  if (!user) throw new ApiError(404, 'User not found');

  const reviews = await Review.find({ reviewee: userId })
    .populate('reviewer', 'name')
    .populate('item', 'name')
    .sort({ createdAt: -1 });
  const reputation = await getReputation(userId);
  return { user, reviews, reputation };
};

module.exports = { getReputation, createReview, getUserReviews };
