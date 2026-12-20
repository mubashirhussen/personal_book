import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    ruleType: {
      type: String,
      required: true,
      enum: ['books_completed', 'streak', 'distinct_categories'],
    },
    threshold: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

export const Achievement = mongoose.model('Achievement', achievementSchema);
