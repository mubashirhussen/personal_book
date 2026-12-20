import mongoose from 'mongoose';

const challengeSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    type: {
      type: String,
      required: true,
      enum: ['books_completed', 'category_books', 'distinct_categories', 'streak'],
    },
    target: { type: Number, required: true, min: 1 },
    category: { type: String, default: null },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
  },
  { timestamps: true }
);

export const Challenge = mongoose.model('Challenge', challengeSchema);
