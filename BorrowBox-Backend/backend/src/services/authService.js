const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const reviewService = require('./reviewService');

const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const register = async ({ name, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) throw new ApiError(409, 'An account with this email already exists');

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({ name: name.trim(), email: normalizedEmail, password: hashedPassword });
  return { user, token: generateToken(user._id) };
};

const login = async ({ email, password }) => {
  // password has select:false in the schema, so we ask for it explicitly here
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  const passwordMatches = user ? await bcrypt.compare(password, user.password) : false;
  if (!passwordMatches) {
    // Same message for "no such user" and "wrong password" so attackers cannot discover registered emails
    throw new ApiError(401, 'Invalid email or password');
  }
  return { user, token: generateToken(user._id) };
};

const getProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');
  const reputation = await reviewService.getReputation(userId);
  return { ...user.toJSON(), reputation };
};

const updateProfile = async (userId, { name }) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');
  user.name = name.trim();
  await user.save();
  return getProfile(userId);
};

module.exports = { register, login, getProfile, updateProfile };
