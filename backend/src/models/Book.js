import mongoose from 'mongoose';
import { normalizeTags } from '../utils/normalizeTags.js';

export const BOOK_STATUSES = ['want-to-read', 'reading', 'completed'];

const bookSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Book owner (userId) is required.'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required.'],
      trim: true,
      minlength: [1, 'Title cannot be empty.'],
      maxlength: [150, 'Title cannot exceed 150 characters.'],
    },
    author: {
      type: String,
      required: [true, 'Author is required.'],
      trim: true,
      minlength: [1, 'Author cannot be empty.'],
      maxlength: [100, 'Author cannot exceed 100 characters.'],
    },
    tags: {
      type: [String],
      default: [],
      set: normalizeTags,
      validate: {
        validator(tags) {
          return (
            tags.length <= 10 &&
            tags.every((tag) => typeof tag === 'string' && tag.length <= 30)
          );
        },
        message: 'A book may have up to 10 tags, each at most 30 characters long.',
      },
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
  },
  {
    timestamps: true,
  }
);

// Compound indexes for owner-scoped listing and filtering
bookSchema.index({ userId: 1, createdAt: -1 });
bookSchema.index({ userId: 1, status: 1, createdAt: -1 });
bookSchema.index({ userId: 1, tags: 1 });

export const Book = mongoose.model('Book', bookSchema);
