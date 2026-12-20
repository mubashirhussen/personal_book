import {
  dismissRecommendation,
  getPersonalizedRecommendations,
  getPopularBooks,
  getSimilarBooks,
  getTrendingBooks,
} from '../services/recommendationService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const recommendationsHandler = asyncHandler(async (req, res) => {
  const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 12));
  const data = await getPersonalizedRecommendations(req.user.id, limit);
  res.status(200).json({ success: true, data });
});

export const similarBooksHandler = asyncHandler(async (req, res) => {
  const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 8));
  const items = await getSimilarBooks(req.params.bookId, req.user.id, limit);
  res.status(200).json({ success: true, data: { items } });
});

export const popularBooksHandler = asyncHandler(async (req, res) => {
  const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 12));
  const items = await getPopularBooks(limit);
  res.status(200).json({ success: true, data: { items } });
});

export const trendingBooksHandler = asyncHandler(async (req, res) => {
  const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 12));
  const items = await getTrendingBooks(limit, 30);
  res.status(200).json({ success: true, data: { items } });
});

export const dismissRecommendationHandler = asyncHandler(async (req, res) => {
  await dismissRecommendation(req.user.id, req.params.bookId);
  res.status(200).json({ success: true, message: 'Recommendation dismissed.' });
});
