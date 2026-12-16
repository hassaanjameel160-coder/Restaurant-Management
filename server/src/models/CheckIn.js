const mongoose = require('mongoose');

const checkInSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    partySize: {
      type: Number,
      required: [true, 'Party size is required'],
      min: [1, 'Party size must be at least 1'],
      max: [20, 'Party size cannot exceed 20'],
    },
    note: {
      type: String,
      trim: true,
      maxlength: [200, 'Note cannot exceed 200 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['Active', 'CheckedOut'],
      default: 'Active',
    },
    checkedInAt: {
      type: Date,
      default: Date.now,
    },
    checkedOutAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

checkInSchema.index({ customer: 1, status: 1 });

module.exports = mongoose.model('CheckIn', checkInSchema);
