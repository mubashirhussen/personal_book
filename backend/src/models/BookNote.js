import mongoose from 'mongoose';

const bookNoteSchema = new mongoose.Schema(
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
    title: {
      type: String,
      required: [true, 'Note title is required.'],
      trim: true,
      maxlength: 120,
    },
    content: {
      type: String,
      required: [true, 'Note content is required.'],
      trim: true,
      maxlength: 3000,
    },
    pageNumber: {
      type: Number,
      default: null,
      min: 1,
      max: 20000,
    },
  },
  { timestamps: true }
);

bookNoteSchema.index({ userId: 1, catalogueBookId: 1, createdAt: -1 });

export const BookNote = mongoose.model('BookNote', bookNoteSchema);
