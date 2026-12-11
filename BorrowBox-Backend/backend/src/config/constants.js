const CATEGORIES = ['Tools', 'Electronics', 'Books', 'Camping', 'Kitchen', 'Garden', 'Sports', 'Other'];

const ITEM_STATUS = {
  AVAILABLE: 'available',
  UNAVAILABLE: 'unavailable',
};

const REQUEST_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved', // an approved request is an "active borrowing" until it is returned
  REJECTED: 'rejected',
  RETURNED: 'returned',
  CANCELLED: 'cancelled',
};

module.exports = { CATEGORIES, ITEM_STATUS, REQUEST_STATUS };
