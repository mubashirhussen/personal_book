import {
  createHighlight,
  createNote,
  createReview,
  deleteHighlight,
  deleteNote,
  deleteRating,
  deleteReview,
  getRatingSummary,
  listBookReviews,
  listHighlights,
  listMyReviews,
  listNotes,
  updateHighlight,
  updateNote,
  updateReview,
  upsertRating,
} from '../services/communityService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getRatingSummaryHandler = asyncHandler(async (req, res) => {
  const data = await getRatingSummary(req.user.id, req.params.bookId);
  res.status(200).json({ success: true, data });
});

export const upsertRatingHandler = asyncHandler(async (req, res) => {
  const data = await upsertRating(req.user.id, req.body);
  res.status(200).json({ success: true, message: 'Rating saved.', data });
});

export const deleteRatingHandler = asyncHandler(async (req, res) => {
  const data = await deleteRating(req.user.id, req.params.bookId);
  res.status(200).json({ success: true, message: 'Rating removed.', data });
});

export const listBookReviewsHandler = asyncHandler(async (req, res) => {
  const reviews = await listBookReviews(req.user.id, req.params.bookId);
  res.status(200).json({ success: true, data: { reviews } });
});

export const listMyReviewsHandler = asyncHandler(async (req, res) => {
  const reviews = await listMyReviews(req.user.id);
  res.status(200).json({ success: true, data: { reviews } });
});

export const createReviewHandler = asyncHandler(async (req, res) => {
  const review = await createReview(req.user.id, req.body);
  res.status(201).json({ success: true, message: 'Review saved.', data: { review } });
});

export const updateReviewHandler = asyncHandler(async (req, res) => {
  const review = await updateReview(req.user.id, req.params.id, req.body);
  res.status(200).json({ success: true, message: 'Review updated.', data: { review } });
});

export const deleteReviewHandler = asyncHandler(async (req, res) => {
  await deleteReview(req.user.id, req.params.id);
  res.status(200).json({ success: true, message: 'Review deleted.' });
});

export const listNotesHandler = asyncHandler(async (req, res) => {
  const notes = await listNotes(req.user.id, req.params.bookId);
  res.status(200).json({ success: true, data: { notes } });
});

export const createNoteHandler = asyncHandler(async (req, res) => {
  const note = await createNote(req.user.id, req.body);
  res.status(201).json({ success: true, message: 'Note saved.', data: { note } });
});

export const updateNoteHandler = asyncHandler(async (req, res) => {
  const note = await updateNote(req.user.id, req.params.id, req.body);
  res.status(200).json({ success: true, message: 'Note updated.', data: { note } });
});

export const deleteNoteHandler = asyncHandler(async (req, res) => {
  await deleteNote(req.user.id, req.params.id);
  res.status(200).json({ success: true, message: 'Note deleted.' });
});

export const listHighlightsHandler = asyncHandler(async (req, res) => {
  const highlights = await listHighlights(req.user.id, req.params.bookId);
  res.status(200).json({ success: true, data: { highlights } });
});

export const createHighlightHandler = asyncHandler(async (req, res) => {
  const highlight = await createHighlight(req.user.id, req.body);
  res.status(201).json({
    success: true,
    message: 'Highlight saved.',
    data: { highlight },
  });
});

export const updateHighlightHandler = asyncHandler(async (req, res) => {
  const highlight = await updateHighlight(req.user.id, req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Highlight updated.',
    data: { highlight },
  });
});

export const deleteHighlightHandler = asyncHandler(async (req, res) => {
  await deleteHighlight(req.user.id, req.params.id);
  res.status(200).json({ success: true, message: 'Highlight deleted.' });
});
