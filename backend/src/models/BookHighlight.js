import mongoose from 'mongoose';

const bookHighlightSchema = new mongoose.Schema(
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
    text: {
      type: String,
      required: [true, 'Highlight text is required.'],
      trim: true,
      maxlength: 1500,
    },
    pageNumber: {
      type: Number,
      default: null,
      min: 1,
      max: 20000,
    },
    comment: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
  },
  { timestamps: true }
);

bookHighlightSchema.index({ userId: 1, catalogueBookId: 1, createdAt: -1 });

export const BookHighlight = mongoose.model('BookHighlight', bookHighlightSchema);
