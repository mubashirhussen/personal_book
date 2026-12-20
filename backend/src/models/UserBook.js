import mongoose from 'mongoose';
import { BOOK_STATUSES } from './Book.js';

const userBookSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'userId is required.'],
      index: true,
    },
    catalogueBookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CatalogueBook',
      required: [true, 'catalogueBookId is required.'],
      index: true,
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: BOOK_STATUSES,
        message: `Status must be one of: ${BOOK_STATUSES.join(', ')}.`,
      },
      default: 'want-to-read',
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate reading records for the same user and catalogue book
userBookSchema.index({ userId: 1, catalogueBookId: 1 }, { unique: true });
userBookSchema.index({ userId: 1, status: 1 });

export const UserBook = mongoose.model('UserBook', userBookSchema);
