import mongoose from 'mongoose';

const readingGoalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    period: {
      type: String,
      required: true,
      enum: ['annual', 'monthly'],
    },
    year: {
      type: Number,
      required: true,
      min: 2000,
      max: 2100,
    },
    month: {
      type: Number,
      default: null,
      min: 1,
      max: 12,
    },
    target: {
      type: Number,
      required: true,
      min: [1, 'Goal target must be at least 1 book.'],
      max: [1000, 'Goal target cannot exceed 1000 books.'],
    },
  },
  {
    timestamps: true,
  }
);

readingGoalSchema.index(
  { userId: 1, period: 1, year: 1, month: 1 },
  { unique: true }
);

export const ReadingGoal = mongoose.model('ReadingGoal', readingGoalSchema);
