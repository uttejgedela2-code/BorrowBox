const mongoose = require('mongoose');
const { CATEGORIES, ITEM_STATUS } = require('../config/constants');

const itemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true,
    minlength: [2, 'Item name must be at least 2 characters'],
    maxlength: [80, 'Item name must be at most 80 characters'],
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    minlength: [10, 'Description must be at least 10 characters'],
    maxlength: [1000, 'Description must be at most 1000 characters'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: { values: CATEGORIES, message: `Category must be one of: ${CATEGORIES.join(', ')}` },
  },
  imageUrl: {
    type: String,
    trim: true,
    default: '',
    match: [/^(https?:\/\/\S+)?$/, 'Image URL must start with http:// or https://'],
  },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  availabilityStatus: {
    type: String,
    enum: Object.values(ITEM_STATUS),
    default: ITEM_STATUS.AVAILABLE,
  },
  createdAt: { type: Date, default: Date.now },
});

itemSchema.index({ owner: 1 });
itemSchema.index({ category: 1, availabilityStatus: 1, createdAt: -1 });

module.exports = mongoose.model('Item', itemSchema);
