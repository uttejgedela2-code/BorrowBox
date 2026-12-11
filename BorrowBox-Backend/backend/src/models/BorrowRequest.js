const mongoose = require('mongoose');
const { REQUEST_STATUS } = require('../config/constants');

const borrowRequestSchema = new mongoose.Schema({
  item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  borrower: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startDate: { type: Date, required: [true, 'Start date is required'] },
  endDate: {
    type: Date,
    required: [true, 'End date is required'],
    validate: {
      validator: function (value) {
        return !this.startDate || value >= this.startDate;
      },
      message: 'End date must be on or after the start date',
    },
  },
  status: {
    type: String,
    enum: Object.values(REQUEST_STATUS),
    default: REQUEST_STATUS.PENDING,
  },
  message: { type: String, trim: true, maxlength: [300, 'Message must be at most 300 characters'], default: '' },
  returnedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
});

// Used by the overlap check
borrowRequestSchema.index({ item: 1, status: 1, startDate: 1, endDate: 1 });
// Used by "sent" and "received" lists and dashboard counts
borrowRequestSchema.index({ borrower: 1, createdAt: -1 });
borrowRequestSchema.index({ owner: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('BorrowRequest', borrowRequestSchema);
