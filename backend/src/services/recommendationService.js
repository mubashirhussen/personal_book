import mongoose from 'mongoose';
import { BookRating } from '../models/BookRating.js';
import { CatalogueBook } from '../models/CatalogueBook.js';
import { DismissedRecommendation } from '../models/DismissedRecommendation.js';
import { UserBook } from '../models/UserBook.js';
import { AppError } from '../utils/AppError.js';

export async function getPersonalizedRecommendations(userId, limit = 12) {
  const [userBooks, userRatings, dismissed, ratingStats, userBookCounts] =
    await Promise.all([
      UserBook.find({ userId })
        .populate('catalogueBookId', 'category author title')
        .lean(),
      BookRating.find({ userId })
        .populate('catalogueBookId', 'category author')
        .lean(),
      DismissedRecommendation.find({ userId }).select('catalogueBookId').lean(),
      BookRating.aggregate([
        {
          $group: {
            _id: '$catalogueBookId',
            avgRating: { $avg: '$rating' },
            ratingCount: { $sum: 1 },
          },
        },
      ]),
      UserBook.aggregate([
        {
          $group: {
            _id: '$catalogueBookId',
            readerCount: { $sum: 1 },
          },
        },
      ]),
    ]);

  const excludeIds = new Set();
  const preferredCategories = new Map();
  const preferredAuthors = new Map();

  for (const record of userBooks) {
    const book = record.catalogueBookId;
    if (!book) continue;
    excludeIds.add(book._id.toString());
    const weight = record.status === 'completed' ? 3 : record.status === 'reading' ? 2 : 1;
    preferredCategories.set(
      book.category,
      (preferredCategories.get(book.category) || 0) + weight
    );
    preferredAuthors.set(
      book.author.toLowerCase(),
      (preferredAuthors.get(book.author.toLowerCase()) || 0) + weight
    );
  }

  for (const r of userRatings) {
    const book = r.catalogueBookId;
    if (!book || r.rating < 4) continue;
    preferredCategories.set(
      book.category,
      (preferredCategories.get(book.category) || 0) + 2
    );
    preferredAuthors.set(
      book.author.toLowerCase(),
      (preferredAuthors.get(book.author.toLowerCase()) || 0) + 2
    );
  }

  for (const d of dismissed) {
    excludeIds.add(d.catalogueBookId.toString());
  }

  const ratingMap = new Map(ratingStats.map((s) => [s._id.toString(), s]));
  const readerMap = new Map(userBookCounts.map((s) => [s._id.toString(), s.readerCount]));

  const excludeObjectIds = [...excludeIds]
    .filter((id) => mongoose.isValidObjectId(id))
    .map((id) => new mongoose.Types.ObjectId(id));

  const candidates = await CatalogueBook.find({
    isArchived: { $ne: true },
    _id: { $nin: excludeObjectIds },
  })
    .limit(200)
    .lean();

  const maxCatWeight = Math.max(1, ...preferredCategories.values());
  const maxAuthWeight = Math.max(1, ...preferredAuthors.values());

  const scored = candidates.map((book) => {
    const id = book._id.toString();
    const catWeight = preferredCategories.get(book.category) || 0;
    const authWeight = preferredAuthors.get(book.author.toLowerCase()) || 0;
    const ratingInfo = ratingMap.get(id);
    const readerCount = readerMap.get(id) || 0;

    let score = 0;
    const reasons = [];

    if (catWeight > 0) {
      score += (catWeight / maxCatWeight) * 45;
      reasons.push(`Matches your interest in ${book.category}`);
    }
    if (authWeight > 0) {
      score += (authWeight / maxAuthWeight) * 35;
      reasons.push(`Because you read ${book.author}`);
    }
    if (ratingInfo && ratingInfo.avgRating >= 3.5) {
      score += (ratingInfo.avgRating / 5) * 15;
      reasons.push(`Rated ${ratingInfo.avgRating.toFixed(1)}/5 by readers`);
    }
    if (readerCount > 0) {
      score += Math.min(5, readerCount);
      if (reasons.length === 0) reasons.push(`Added by ${readerCount} reader(s)`);
    }
    if (reasons.length === 0) {
      reasons.push(`Explore ${book.category}`);
    }

    return {
      ...book,
      score: Number(score.toFixed(2)),
      reason: reasons[0],
      reasons,
      averageRating: ratingInfo ? Number(ratingInfo.avgRating.toFixed(2)) : 0,
      ratingCount: ratingInfo?.ratingCount || 0,
    };
  });

  scored.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));

  return {
    items: scored.slice(0, limit),
    hasPersonalization: preferredCategories.size > 0,
  };
}

export async function getSimilarBooks(bookId, userId, limit = 8) {
  const source = await CatalogueBook.findById(bookId).lean();
  if (!source) {
    throw new AppError('Catalogue book not found.', 404);
  }

  const dismissed = await DismissedRecommendation.find({ userId })
    .select('catalogueBookId')
    .lean();
  const excludedIds = [
    source._id,
    ...dismissed.map((d) => d.catalogueBookId),
  ];

  const candidates = await CatalogueBook.find({
    isArchived: { $ne: true },
    _id: { $nin: excludedIds },
    $or: [{ category: source.category }, { author: source.author }],
  })
    .limit(limit * 3)
    .lean();

  const scored = candidates.map((book) => {
    const sameAuthor = book.author.toLowerCase() === source.author.toLowerCase();
    const sameCategory = book.category === source.category;
    const score = (sameAuthor ? 60 : 0) + (sameCategory ? 40 : 0);
    const reason = sameAuthor
      ? `Same author as ${source.title}`
      : `Same category: ${source.category}`;
    return { ...book, score, reason };
  });

  scored.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  return scored.slice(0, limit);
}

export async function getPopularBooks(limit = 12) {
  const [ratingStats, readerStats] = await Promise.all([
    BookRating.aggregate([
      {
        $group: {
          _id: '$catalogueBookId',
          averageRating: { $avg: '$rating' },
          ratingCount: { $sum: 1 },
        },
      },
    ]),
    UserBook.aggregate([
      {
        $group: {
          _id: '$catalogueBookId',
          readerCount: { $sum: 1 },
          completedCount: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
          },
        },
      },
    ]),
  ]);

  const combined = new Map();
  for (const r of ratingStats) {
    combined.set(r._id.toString(), {
      id: r._id,
      averageRating: Number(r.averageRating.toFixed(2)),
      ratingCount: r.ratingCount,
      readerCount: 0,
      completedCount: 0,
    });
  }
  for (const u of readerStats) {
    const key = u._id.toString();
    const existing = combined.get(key) || {
      id: u._id,
      averageRating: 0,
      ratingCount: 0,
      readerCount: 0,
      completedCount: 0,
    };
    existing.readerCount = u.readerCount;
    existing.completedCount = u.completedCount;
    combined.set(key, existing);
  }

  if (combined.size === 0) return [];

  const ranked = [...combined.values()]
    .map((entry) => ({
      ...entry,
      popularityScore:
        entry.averageRating * Math.log2(entry.ratingCount + 1) +
        entry.readerCount * 1.5 +
        entry.completedCount * 2,
    }))
    .sort((a, b) => b.popularityScore - a.popularityScore)
    .slice(0, limit);

  const books = await CatalogueBook.find({
    _id: { $in: ranked.map((r) => r.id) },
    isArchived: { $ne: true },
  }).lean();
  const bookMap = new Map(books.map((b) => [b._id.toString(), b]));

  return ranked
    .map((r) => {
      const book = bookMap.get(r.id.toString());
      if (!book) return null;
      return {
        ...book,
        averageRating: r.averageRating,
        ratingCount: r.ratingCount,
        readerCount: r.readerCount,
        completedCount: r.completedCount,
      };
    })
    .filter(Boolean);
}

export async function getTrendingBooks(limit = 12, windowDays = 30) {
  const since = new Date(Date.now() - windowDays * 24 * 60 * 60 * 1000);

  // Distinct users per book within the recent window (prevents duplicate inflation)
  const activity = await UserBook.aggregate([
    { $match: { updatedAt: { $gte: since } } },
    {
      $group: {
        _id: '$catalogueBookId',
        uniqueUsers: { $addToSet: '$userId' },
      },
    },
    {
      $project: {
        recentReaders: { $size: '$uniqueUsers' },
      },
    },
    { $sort: { recentReaders: -1 } },
    { $limit: limit },
  ]);

  if (activity.length === 0) return [];

  const books = await CatalogueBook.find({
    _id: { $in: activity.map((a) => a._id) },
    isArchived: { $ne: true },
  }).lean();
  const bookMap = new Map(books.map((b) => [b._id.toString(), b]));

  return activity
    .map((a) => {
      const book = bookMap.get(a._id.toString());
      if (!book) return null;
      return {
        ...book,
        recentReaders: a.recentReaders,
        windowDays,
      };
    })
    .filter(Boolean);
}

export async function dismissRecommendation(userId, bookId) {
  const exists = await CatalogueBook.exists({ _id: bookId });
  if (!exists) {
    throw new AppError('Catalogue book not found.', 404);
  }

  await DismissedRecommendation.findOneAndUpdate(
    { userId, catalogueBookId: bookId },
    { $setOnInsert: { userId, catalogueBookId: bookId } },
    { upsert: true }
  );
}
