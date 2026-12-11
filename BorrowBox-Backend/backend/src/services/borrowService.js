const BorrowRequest = require('../models/BorrowRequest');
const Item = require('../models/Item');
const Review = require('../models/Review');
const ApiError = require('../utils/ApiError');
const { parseDate, today } = require('../utils/dates');
const { ITEM_STATUS, REQUEST_STATUS } = require('../config/constants');

const POPULATE = [
  { path: 'item', select: 'name imageUrl category' },
  { path: 'borrower', select: 'name' },
  { path: 'owner', select: 'name' },
];

// Two date ranges overlap when each one starts before (or on the day) the other one ends.
// Only APPROVED requests block dates. Returned requests free their dates again.
const findOverlap = (itemId, startDate, endDate, excludeRequestId) => {
  const query = {
    item: itemId,
    status: REQUEST_STATUS.APPROVED,
    startDate: { $lte: endDate },
    endDate: { $gte: startDate },
  };
  if (excludeRequestId) query._id = { $ne: excludeRequestId };
  return BorrowRequest.findOne(query);
};

const getRequestOrFail = async (requestId) => {
  const request = await BorrowRequest.findById(requestId);
  if (!request) throw new ApiError(404, 'Borrow request not found');
  return request;
};

const createRequest = async (userId, { itemId, startDate, endDate, message }) => {
  const start = parseDate(startDate);
  const end = parseDate(endDate);
  if (!start || !end) throw new ApiError(400, 'Please provide valid start and end dates');
  if (start < today()) throw new ApiError(400, 'Start date cannot be in the past');
  if (end < start) throw new ApiError(400, 'End date must be on or after the start date');

  const item = await Item.findById(itemId);
  if (!item) throw new ApiError(404, 'Item not found');
  if (item.owner.equals(userId)) throw new ApiError(400, 'You cannot borrow your own item');
  if (item.availabilityStatus !== ITEM_STATUS.AVAILABLE) {
    throw new ApiError(400, 'This item is currently not available for borrowing');
  }

  const alreadyPending = await BorrowRequest.findOne({
    item: item._id,
    borrower: userId,
    status: REQUEST_STATUS.PENDING,
  });
  if (alreadyPending) throw new ApiError(409, 'You already have a pending request for this item');

  const conflict = await findOverlap(item._id, start, end);
  if (conflict) {
    throw new ApiError(409, 'These dates overlap with an approved borrowing. Please choose different dates.');
  }

  const request = await BorrowRequest.create({
    item: item._id,
    borrower: userId,
    owner: item.owner,
    startDate: start,
    endDate: end,
    message,
  });
  return request.populate(POPULATE);
};

const approveRequest = async (requestId, userId) => {
  const request = await getRequestOrFail(requestId);
  if (!request.owner.equals(userId)) throw new ApiError(403, 'Only the item owner can approve this request');
  if (request.status !== REQUEST_STATUS.PENDING) {
    throw new ApiError(400, `Only pending requests can be approved (this one is ${request.status})`);
  }

  const conflict = await findOverlap(request.item, request.startDate, request.endDate, request._id);
  if (conflict) {
    throw new ApiError(409, 'Cannot approve: these dates overlap with another approved borrowing for this item');
  }

  request.status = REQUEST_STATUS.APPROVED;
  await request.save();
  return request.populate(POPULATE);
};

const rejectRequest = async (requestId, userId) => {
  const request = await getRequestOrFail(requestId);
  if (!request.owner.equals(userId)) throw new ApiError(403, 'Only the item owner can reject this request');
  if (request.status !== REQUEST_STATUS.PENDING) {
    throw new ApiError(400, `Only pending requests can be rejected (this one is ${request.status})`);
  }
  request.status = REQUEST_STATUS.REJECTED;
  await request.save();
  return request.populate(POPULATE);
};

const cancelRequest = async (requestId, userId) => {
  const request = await getRequestOrFail(requestId);
  if (!request.borrower.equals(userId)) throw new ApiError(403, 'Only the borrower can cancel this request');
  if (request.status !== REQUEST_STATUS.PENDING) {
    throw new ApiError(400, `Only pending requests can be cancelled (this one is ${request.status})`);
  }
  request.status = REQUEST_STATUS.CANCELLED;
  await request.save();
  return request.populate(POPULATE);
};

const confirmReturn = async (requestId, userId) => {
  const request = await getRequestOrFail(requestId);
  if (!request.owner.equals(userId)) throw new ApiError(403, 'Only the item owner can confirm a return');
  if (request.status !== REQUEST_STATUS.APPROVED) {
    throw new ApiError(400, `Only active borrowings can be marked as returned (this one is ${request.status})`);
  }
  request.status = REQUEST_STATUS.RETURNED;
  request.returnedAt = new Date();
  await request.save();
  return request.populate(POPULATE);
};

// Adds hasReviewed:true/false so the UI knows whether to show a "Leave a review" button
const attachReviewFlag = async (requests, userId) => {
  const reviews = await Review.find({
    reviewer: userId,
    borrowRequest: { $in: requests.map((r) => r._id) },
  }).select('borrowRequest');
  const reviewedIds = new Set(reviews.map((r) => String(r.borrowRequest)));
  return requests.map((r) => ({ ...r.toObject(), hasReviewed: reviewedIds.has(String(r._id)) }));
};

const listRequests = async (filter, userId, status) => {
  const query = { ...filter };
  if (status && Object.values(REQUEST_STATUS).includes(status)) query.status = status;
  const requests = await BorrowRequest.find(query).populate(POPULATE).sort({ createdAt: -1 });
  return attachReviewFlag(requests, userId);
};

const getSentRequests = (userId, status) => listRequests({ borrower: userId }, userId, status);
const getReceivedRequests = (userId, status) => listRequests({ owner: userId }, userId, status);

const getDashboardStats = async (userId) => {
  const involved = { $or: [{ owner: userId }, { borrower: userId }] };
  const [totalItems, availableItems, pendingRequests, activeBorrowings, completedReturns] = await Promise.all([
    Item.countDocuments({ owner: userId }),
    Item.countDocuments({ owner: userId, availabilityStatus: ITEM_STATUS.AVAILABLE }),
    BorrowRequest.countDocuments({ owner: userId, status: REQUEST_STATUS.PENDING }),
    BorrowRequest.countDocuments({ ...involved, status: REQUEST_STATUS.APPROVED }),
    BorrowRequest.countDocuments({ ...involved, status: REQUEST_STATUS.RETURNED }),
  ]);
  return { totalItems, availableItems, pendingRequests, activeBorrowings, completedReturns };
};

module.exports = {
  createRequest,
  approveRequest,
  rejectRequest,
  cancelRequest,
  confirmReturn,
  getSentRequests,
  getReceivedRequests,
  getDashboardStats,
};
