import mongoose from 'mongoose';
import { Book, BOOK_STATUSES } from '../models/Book.js';
import { UserBook } from '../models/UserBook.js';

function buildEmptyCounts() {
  return Object.fromEntries(BOOK_STATUSES.map((status) => [status, 0]));
}

export async function getDashboardStats(userId) {
  const ownerObjectId = new mongoose.Types.ObjectId(userId);

  const [personalGrouped, catalogueGrouped] = await Promise.all([
    Book.aggregate([
      { $match: { userId: ownerObjectId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    UserBook.aggregate([
      { $match: { userId: ownerObjectId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  const personalCounts = buildEmptyCounts();
  for (const entry of personalGrouped) {
    if (Object.prototype.hasOwnProperty.call(personalCounts, entry._id)) {
      personalCounts[entry._id] = entry.count;
    }
  }

  const catalogueCounts = buildEmptyCounts();
  for (const entry of catalogueGrouped) {
    if (Object.prototype.hasOwnProperty.call(catalogueCounts, entry._id)) {
      catalogueCounts[entry._id] = entry.count;
    }
  }

  const combinedByStatus = Object.fromEntries(
    BOOK_STATUSES.map((status) => [
      status,
      personalCounts[status] + catalogueCounts[status],
    ])
  );

  const total = BOOK_STATUSES.reduce(
    (sum, status) => sum + combinedByStatus[status],
    0
  );

  return {
    total,
    counts: {
      wantToRead: combinedByStatus['want-to-read'],
      reading: combinedByStatus.reading,
      completed: combinedByStatus.completed,
    },
    byStatus: combinedByStatus,
    catalogueReadingList: {
      total: BOOK_STATUSES.reduce((sum, s) => sum + catalogueCounts[s], 0),
      counts: {
        wantToRead: catalogueCounts['want-to-read'],
        reading: catalogueCounts.reading,
        completed: catalogueCounts.completed,
      },
    },
    personalBooks: {
      total: BOOK_STATUSES.reduce((sum, s) => sum + personalCounts[s], 0),
      counts: {
        wantToRead: personalCounts['want-to-read'],
        reading: personalCounts.reading,
        completed: personalCounts.completed,
      },
    },
  };
}
