import mongoose from 'mongoose';

const dismissedRecommendationSchema = new mongoose.Schema(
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
    },
  },
  { timestamps: true }
);

dismissedRecommendationSchema.index(
  { userId: 1, catalogueBookId: 1 },
  { unique: true }
);

export const DismissedRecommendation = mongoose.model(
  'DismissedRecommendation',
  dismissedRecommendationSchema
);
