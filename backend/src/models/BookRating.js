import mongoose from 'mongoose';

const bookRatingSchema = new mongoose.Schema(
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
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
  },
  { timestamps: true }
);

bookRatingSchema.index({ userId: 1, catalogueBookId: 1 }, { unique: true });

export const BookRating = mongoose.model('BookRating', bookRatingSchema);
