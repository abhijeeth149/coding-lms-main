const mongoose = require('mongoose');

/**
 * User Schema
 * - Supports ONLY two roles: student, admin
 * - Default role is ALWAYS student
 * - Admin role can ONLY be assigned manually (DB / seed script)
 */
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    index: true
  },

  passwordHash: {
    type: String,
    required: true
  },

  role: {
    type: String,
    enum: ['student', 'admin'],
    default: 'student',
    immutable: false // role can exist but NOT changed via API
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

/**
 * IMPORTANT SECURITY NOTES
 * - There is NO API that updates `role`
 * - Registration always forces role=student
 * - Admin must be inserted manually
 */

module.exports = mongoose.model('User', userSchema);