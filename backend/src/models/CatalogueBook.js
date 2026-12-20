import mongoose from 'mongoose';

export const CATALOGUE_CATEGORIES = [
  'Programming and Software Development',
  'Artificial Intelligence and Machine Learning',
  'Data Science',
  'Cybersecurity',
  'Engineering and Technology',
  'Business and Management',
  'Personal Development',
  'Science and Mathematics',
  'History and Biography',
  'Fiction and Literature',
];

const catalogueBookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required.'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters.'],
    },
    author: {
      type: String,
      required: [true, 'Author is required.'],
      trim: true,
      maxlength: [150, 'Author cannot exceed 150 characters.'],
    },
    category: {
      type: String,
      required: [true, 'Category is required.'],
      enum: {
        values: CATALOGUE_CATEGORIES,
        message: 'Invalid catalogue category.',
      },
      index: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1500, 'Description cannot exceed 1500 characters.'],
    },
    isbn: {
      type: String,
      trim: true,
      default: null,
    },
    publishedYear: {
      type: Number,
      default: null,
    },
    coverImage: {
      type: String,
      trim: true,
      default: null,
    },
    sourceKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

catalogueBookSchema.index({ category: 1, title: 1 });
catalogueBookSchema.index({ title: 'text', author: 'text' });
catalogueBookSchema.index(
  { isbn: 1 },
  {
    unique: true,
    partialFilterExpression: { isbn: { $type: 'string', $gt: '' } },
  }
);

export const CatalogueBook = mongoose.model('CatalogueBook', catalogueBookSchema);
