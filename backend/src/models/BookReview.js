import mongoose from 'mongoose';

const bookReviewSchema = new mongoose.Schema(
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
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: [true, 'Review content is required.'],
      trim: true,
      minlength: [3, 'Review must be at least 3 characters.'],
      maxlength: [2000, 'Review cannot exceed 2000 characters.'],
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

bookReviewSchema.index({ catalogueBookId: 1, isPublic: 1, createdAt: -1 });

export const BookReview = mongoose.model('BookReview', bookReviewSchema);
