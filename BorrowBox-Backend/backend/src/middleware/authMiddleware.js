const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// Protects a route: requires "Authorization: Bearer <token>" and puts the user on req.user
const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    throw new ApiError(401, 'Not authorized. Please log in.');
  }
  const token = header.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET); // throws if invalid or expired
  const user = await User.findById(decoded.id);
  if (!user) {
    throw new ApiError(401, 'The account for this token no longer exists.');
  }
  req.user = user;
  next();
});

module.exports = { protect };
