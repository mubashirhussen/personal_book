import mongoose from 'mongoose';
import { Book, BOOK_STATUSES } from '../models/Book.js';

export async function getDashboardStats(userId) {
  const ownerObjectId = new mongoose.Types.ObjectId(userId);

  const grouped = await Book.aggregate([
    { $match: { userId: ownerObjectId } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const counts = Object.fromEntries(BOOK_STATUSES.map((status) => [status, 0]));
  let total = 0;

  for (const entry of grouped) {
    if (Object.prototype.hasOwnProperty.call(counts, entry._id)) {
      counts[entry._id] = entry.count;
      total += entry.count;
    }
  }

  return {
    total,
    counts: {
      wantToRead: counts['want-to-read'],
      reading: counts.reading,
      completed: counts.completed,
    },
    byStatus: counts,
  };
}
