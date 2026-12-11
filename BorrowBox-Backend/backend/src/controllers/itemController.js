const itemService = require('../services/itemService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const listItems = asyncHandler(async (req, res) => {
  const items = await itemService.getItems(req.query);
  sendSuccess(res, items, 'Items fetched');
});

const listMyItems = asyncHandler(async (req, res) => {
  const items = await itemService.getMyItems(req.user._id);
  sendSuccess(res, items, 'Your items fetched');
});

const getItem = asyncHandler(async (req, res) => {
  const item = await itemService.getItemById(req.params.id);
  sendSuccess(res, item, 'Item fetched');
});

const createItem = asyncHandler(async (req, res) => {
  const item = await itemService.createItem(req.user._id, req.body);
  sendSuccess(res, item, 'Item created', 201);
});

const updateItem = asyncHandler(async (req, res) => {
  const item = await itemService.updateItem(req.params.id, req.user._id, req.body);
  sendSuccess(res, item, 'Item updated');
});

const deleteItem = asyncHandler(async (req, res) => {
  await itemService.deleteItem(req.params.id, req.user._id);
  sendSuccess(res, null, 'Item deleted');
});

module.exports = { listItems, listMyItems, getItem, createItem, updateItem, deleteItem };
