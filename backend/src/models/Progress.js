const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  question: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
  attempts: { type: Number, default: 0 },
  solved: { type: Boolean, default: false },
  accuracy: { type: Number, default: 0 }, // % correct over attempts or testcases
  lastAttemptAt: Date,
});

module.exports = mongoose.model('Progress', progressSchema);