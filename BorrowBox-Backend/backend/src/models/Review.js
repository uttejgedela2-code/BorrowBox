const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reviewee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
  // The completed borrowing this review is about (lets us allow only one review per person per borrowing)
  borrowRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'BorrowRequest', required: true },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be between 1 and 5'],
    max: [5, 'Rating must be between 1 and 5'],
    validate: { validator: Number.isInteger, message: 'Rating must be a whole number' },
  },
  comment: { type: String, trim: true, maxlength: [500, 'Comment must be at most 500 characters'], default: '' },
  createdAt: { type: Date, default: Date.now },
});

reviewSchema.index({ borrowRequest: 1, reviewer: 1 }, { unique: true });
reviewSchema.index({ reviewee: 1, createdAt: -1 });

module.exports = mongoose.model('Review', reviewSchema);
