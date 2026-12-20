import mongoose from 'mongoose';
import { BookHighlight } from '../models/BookHighlight.js';
import { BookNote } from '../models/BookNote.js';
import { BookRating } from '../models/BookRating.js';
import { BookReview } from '../models/BookReview.js';
import { CatalogueBook } from '../models/CatalogueBook.js';
import { AppError } from '../utils/AppError.js';

async function ensureBookExists(catalogueBookId) {
  const exists = await CatalogueBook.exists({ _id: catalogueBookId });
  if (!exists) {
    throw new AppError('Catalogue book not found.', 404);
  }
}

export async function getRatingSummary(userId, catalogueBookId) {
  const bookObjectId = new mongoose.Types.ObjectId(catalogueBookId);

  const [agg, userRating] = await Promise.all([
    BookRating.aggregate([
      { $match: { catalogueBookId: bookObjectId } },
      {
        $group: {
          _id: null,
          average: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]),
    BookRating.findOne({ userId, catalogueBookId }).select('rating').lean(),
  ]);

  return {
    averageRating: agg[0] ? Number(agg[0].average.toFixed(2)) : 0,
    ratingCount: agg[0]?.count || 0,
    myRating: userRating?.rating || null,
  };
}

export async function upsertRating(userId, { catalogueBookId, rating }) {
  await ensureBookExists(catalogueBookId);
  await BookRating.findOneAndUpdate(
    { userId, catalogueBookId },
    { $set: { rating } },
    { upsert: true, returnDocument: 'after', runValidators: true }
  );
  return getRatingSummary(userId, catalogueBookId);
}

export async function deleteRating(userId, catalogueBookId) {
  const deleted = await BookRating.findOneAndDelete({
    userId,
    catalogueBookId,
  }).lean();
  if (!deleted) {
    throw new AppError('Rating not found.', 404);
  }
  return getRatingSummary(userId, catalogueBookId);
}

export async function listBookReviews(userId, catalogueBookId) {
  // Only return reviews that are explicitly public OR owned by the current user
  const reviews = await BookReview.find({
    catalogueBookId,
    $or: [{ isPublic: true }, { userId }],
  })
    .populate('userId', 'name')
    .sort({ createdAt: -1 })
    .lean();

  return reviews.map((review) => ({
    id: review._id.toString(),
    catalogueBookId: review.catalogueBookId.toString(),
    content: review.content,
    isPublic: Boolean(review.isPublic),
    isOwner: review.userId?._id?.toString() === userId,
    authorName: review.userId?.name || 'Reader',
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
  }));
}

export async function listMyReviews(userId) {
  const reviews = await BookReview.find({ userId })
    .populate('catalogueBookId', 'title author category coverImage')
    .sort({ updatedAt: -1 })
    .lean();

  return reviews.map((r) => ({
    id: r._id.toString(),
    content: r.content,
    isPublic: Boolean(r.isPublic),
    book: r.catalogueBookId,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  }));
}

export async function createReview(userId, { catalogueBookId, content, isPublic = false }) {
  await ensureBookExists(catalogueBookId);
  const review = await BookReview.create({
    userId,
    catalogueBookId,
    content,
    isPublic: Boolean(isPublic),
  });
  return {
    id: review._id.toString(),
    catalogueBookId: review.catalogueBookId.toString(),
    content: review.content,
    isPublic: review.isPublic,
    isOwner: true,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
  };
}

export async function updateReview(userId, reviewId, payload) {
  const updates = {};
  if (payload.content !== undefined) updates.content = payload.content;
  if (payload.isPublic !== undefined) updates.isPublic = Boolean(payload.isPublic);

  const review = await BookReview.findOneAndUpdate(
    { _id: reviewId, userId },
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  ).lean();

  if (!review) {
    throw new AppError('Review not found.', 404);
  }
  return {
    id: review._id.toString(),
    catalogueBookId: review.catalogueBookId.toString(),
    content: review.content,
    isPublic: review.isPublic,
    isOwner: true,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
  };
}

export async function deleteReview(userId, reviewId) {
  const deleted = await BookReview.findOneAndDelete({ _id: reviewId, userId }).lean();
  if (!deleted) {
    throw new AppError('Review not found.', 404);
  }
}

export async function listNotes(userId, catalogueBookId) {
  return BookNote.find({ userId, catalogueBookId })
    .sort({ createdAt: -1 })
    .lean();
}

export async function createNote(userId, payload) {
  await ensureBookExists(payload.catalogueBookId);
  return BookNote.create({
    userId,
    catalogueBookId: payload.catalogueBookId,
    title: payload.title,
    content: payload.content,
    pageNumber: payload.pageNumber ?? null,
  });
}

export async function updateNote(userId, noteId, payload) {
  const updates = {};
  if (payload.title !== undefined) updates.title = payload.title;
  if (payload.content !== undefined) updates.content = payload.content;
  if (payload.pageNumber !== undefined) updates.pageNumber = payload.pageNumber;

  const note = await BookNote.findOneAndUpdate(
    { _id: noteId, userId },
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  ).lean();

  if (!note) {
    throw new AppError('Note not found.', 404);
  }
  return note;
}

export async function deleteNote(userId, noteId) {
  const deleted = await BookNote.findOneAndDelete({ _id: noteId, userId }).lean();
  if (!deleted) {
    throw new AppError('Note not found.', 404);
  }
}

export async function listHighlights(userId, catalogueBookId) {
  return BookHighlight.find({ userId, catalogueBookId })
    .sort({ createdAt: -1 })
    .lean();
}

export async function createHighlight(userId, payload) {
  await ensureBookExists(payload.catalogueBookId);
  return BookHighlight.create({
    userId,
    catalogueBookId: payload.catalogueBookId,
    text: payload.text,
    pageNumber: payload.pageNumber ?? null,
    comment: payload.comment || '',
  });
}

export async function updateHighlight(userId, highlightId, payload) {
  const updates = {};
  if (payload.text !== undefined) updates.text = payload.text;
  if (payload.pageNumber !== undefined) updates.pageNumber = payload.pageNumber;
  if (payload.comment !== undefined) updates.comment = payload.comment;

  const highlight = await BookHighlight.findOneAndUpdate(
    { _id: highlightId, userId },
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  ).lean();

  if (!highlight) {
    throw new AppError('Highlight not found.', 404);
  }
  return highlight;
}

export async function deleteHighlight(userId, highlightId) {
  const deleted = await BookHighlight.findOneAndDelete({
    _id: highlightId,
    userId,
  }).lean();
  if (!deleted) {
    throw new AppError('Highlight not found.', 404);
  }
}
