const Item = require('../models/Item');
const BorrowRequest = require('../models/BorrowRequest');
const ApiError = require('../utils/ApiError');
const reviewService = require('./reviewService');
const { today } = require('../utils/dates');
const { CATEGORIES, ITEM_STATUS, REQUEST_STATUS } = require('../config/constants');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// By default only available items are listed. Pass status=all to include unavailable ones.
const getItems = async ({ search, category, status }) => {
  const filter = {};
  if (status !== 'all') filter.availabilityStatus = ITEM_STATUS.AVAILABLE;
  if (category && CATEGORIES.includes(category)) filter.category = category;
  if (search && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: pattern }, { description: pattern }];
  }
  return Item.find(filter).populate('owner', 'name').sort({ createdAt: -1 }).limit(100);
};

const getMyItems = async (userId) => Item.find({ owner: userId }).populate('owner', 'name').sort({ createdAt: -1 });

// Item details + upcoming approved bookings (for the availability calendar) + owner reputation
const getItemById = async (itemId) => {
  const item = await Item.findById(itemId).populate('owner', 'name createdAt');
  if (!item) throw new ApiError(404, 'Item not found');

  const bookings = await BorrowRequest.find({
    item: item._id,
    status: REQUEST_STATUS.APPROVED,
    endDate: { $gte: today() },
  })
    .select('startDate endDate')
    .sort({ startDate: 1 });

  const ownerReputation = await reviewService.getReputation(item.owner._id);
  return { ...item.toObject(), bookings, ownerReputation };
};

const createItem = async (userId, data) => {
  const { name, description, category, imageUrl, availabilityStatus } = data;
  return Item.create({ name, description, category, imageUrl, availabilityStatus, owner: userId });
};

const getOwnedItemOrFail = async (itemId, userId, action) => {
  const item = await Item.findById(itemId);
  if (!item) throw new ApiError(404, 'Item not found');
  if (!item.owner.equals(userId)) throw new ApiError(403, `You can only ${action} your own items`);
  return item;
};

const updateItem = async (itemId, userId, data) => {
  const item = await getOwnedItemOrFail(itemId, userId, 'edit');
  ['name', 'description', 'category', 'imageUrl', 'availabilityStatus'].forEach((field) => {
    if (data[field] !== undefined) item[field] = data[field];
  });
  await item.save();
  return item;
};

const deleteItem = async (itemId, userId) => {
  const item = await getOwnedItemOrFail(itemId, userId, 'delete');

  const activeBorrowing = await BorrowRequest.findOne({ item: item._id, status: REQUEST_STATUS.APPROVED });
  if (activeBorrowing) {
    throw new ApiError(409, 'This item has an active borrowing. Confirm its return before deleting it.');
  }

  await BorrowRequest.deleteMany({ item: item._id });
  await item.deleteOne();
};

module.exports = { getItems, getMyItems, getItemById, createItem, updateItem, deleteItem };
