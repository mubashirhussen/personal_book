import mongoose from 'mongoose';

const readingSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    catalogueBookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CatalogueBook',
      default: null,
    },
    bookTitle: {
      type: String,
      required: [true, 'Book title is required.'],
      trim: true,
      maxlength: 200,
    },
    date: {
      // Stored as local calendar date string YYYY-MM-DD for accurate streak calculation
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format.'],
      index: true,
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: [1, 'Duration must be at least 1 minute.'],
      max: [1440, 'Duration cannot exceed 1440 minutes.'],
    },
    pagesRead: {
      type: Number,
      default: 0,
      min: [0, 'Pages read cannot be negative.'],
      max: [5000, 'Pages read seems unrealistically high.'],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  }
);

readingSessionSchema.index({ userId: 1, date: -1 });

export const ReadingSession = mongoose.model('ReadingSession', readingSessionSchema);
