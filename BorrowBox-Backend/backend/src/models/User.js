const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [60, 'Name must be at most 60 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true, // also creates a unique index
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    select: false, // never returned by queries unless explicitly requested
  },
  createdAt: { type: Date, default: Date.now },
});

// Make sure the password hash is never sent to the client
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
