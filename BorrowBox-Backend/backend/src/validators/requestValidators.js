const ApiError = require('../utils/ApiError');
const { CATEGORIES, ITEM_STATUS } = require('../config/constants');
const { parseDate, today } = require('../utils/dates');

const isString = (v) => typeof v === 'string';
const lengthBetween = (v, min, max) => isString(v) && v.trim().length >= min && v.trim().length <= max;
const isEmail = (v) => isString(v) && /^\S+@\S+\.\S+$/.test(v.trim());
const isHttpUrl = (v) => isString(v) && /^https?:\/\/\S+$/.test(v.trim());

// Turns a "check" function (returns a list of problems) into Express middleware
const validate = (check) => (req, res, next) => {
  const errors = check(req.body || {});
  if (errors.length > 0) {
    return next(new ApiError(400, 'Validation failed', errors));
  }
  next();
};

const checkRegister = (body) => {
  const errors = [];
  if (!lengthBetween(body.name, 2, 60)) errors.push({ field: 'name', message: 'Name must be 2-60 characters' });
  if (!isEmail(body.email)) errors.push({ field: 'email', message: 'A valid email is required' });
  if (!isString(body.password) || body.password.length < 6) {
    errors.push({ field: 'password', message: 'Password must be at least 6 characters' });
  }
  return errors;
};

const checkLogin = (body) => {
  const errors = [];
  if (!isEmail(body.email)) errors.push({ field: 'email', message: 'A valid email is required' });
  if (!isString(body.password) || body.password.length === 0) {
    errors.push({ field: 'password', message: 'Password is required' });
  }
  return errors;
};

const checkProfileUpdate = (body) => {
  const errors = [];
  if (!lengthBetween(body.name, 2, 60)) errors.push({ field: 'name', message: 'Name must be 2-60 characters' });
  return errors;
};

// For create all main fields are required. For update (partial = true) only the fields sent are checked.
const checkItem = (body, partial) => {
  const errors = [];
  const has = (field) => body[field] !== undefined;

  if (!partial || has('name')) {
    if (!lengthBetween(body.name, 2, 80)) errors.push({ field: 'name', message: 'Item name must be 2-80 characters' });
  }
  if (!partial || has('description')) {
    if (!lengthBetween(body.description, 10, 1000)) {
      errors.push({ field: 'description', message: 'Description must be 10-1000 characters' });
    }
  }
  if (!partial || has('category')) {
    if (!CATEGORIES.includes(body.category)) {
      errors.push({ field: 'category', message: `Category must be one of: ${CATEGORIES.join(', ')}` });
    }
  }
  if (has('imageUrl') && body.imageUrl !== '' && !isHttpUrl(body.imageUrl)) {
    errors.push({ field: 'imageUrl', message: 'Image URL must start with http:// or https://' });
  }
  if (has('availabilityStatus') && !Object.values(ITEM_STATUS).includes(body.availabilityStatus)) {
    errors.push({ field: 'availabilityStatus', message: 'Availability must be "available" or "unavailable"' });
  }
  if (partial && Object.keys(body).length === 0) {
    errors.push({ field: 'body', message: 'Send at least one field to update' });
  }
  return errors;
};

const checkBorrowRequest = (body) => {
  const errors = [];
  if (!isString(body.itemId) || body.itemId.length === 0) errors.push({ field: 'itemId', message: 'itemId is required' });

  const start = isString(body.startDate) ? parseDate(body.startDate) : null;
  const end = isString(body.endDate) ? parseDate(body.endDate) : null;
  if (!start) errors.push({ field: 'startDate', message: 'A valid start date is required (YYYY-MM-DD)' });
  if (!end) errors.push({ field: 'endDate', message: 'A valid end date is required (YYYY-MM-DD)' });
  if (start && start < today()) errors.push({ field: 'startDate', message: 'Start date cannot be in the past' });
  if (start && end && end < start) errors.push({ field: 'endDate', message: 'End date must be on or after the start date' });
  if (body.message !== undefined && (!isString(body.message) || body.message.length > 300)) {
    errors.push({ field: 'message', message: 'Message must be at most 300 characters' });
  }
  return errors;
};

const checkReview = (body) => {
  const errors = [];
  if (!isString(body.borrowRequestId) || body.borrowRequestId.length === 0) {
    errors.push({ field: 'borrowRequestId', message: 'borrowRequestId is required' });
  }
  if (!Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5) {
    errors.push({ field: 'rating', message: 'Rating must be a whole number from 1 to 5' });
  }
  if (body.comment !== undefined && (!isString(body.comment) || body.comment.length > 500)) {
    errors.push({ field: 'comment', message: 'Comment must be at most 500 characters' });
  }
  return errors;
};

module.exports = {
  validateRegister: validate(checkRegister),
  validateLogin: validate(checkLogin),
  validateProfileUpdate: validate(checkProfileUpdate),
  validateCreateItem: validate((b) => checkItem(b, false)),
  validateUpdateItem: validate((b) => checkItem(b, true)),
  validateBorrowRequest: validate(checkBorrowRequest),
  validateReview: validate(checkReview),
};
