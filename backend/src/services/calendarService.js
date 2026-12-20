import { Book } from '../models/Book.js';
import { BookNote } from '../models/BookNote.js';
import { BookReview } from '../models/BookReview.js';
import { ReadingSession } from '../models/ReadingSession.js';
import { UserAchievement } from '../models/UserAchievement.js';
import { UserBook } from '../models/UserBook.js';
import { AppError } from '../utils/AppError.js';

function formatDateYMD(dateValue) {
  const d = new Date(dateValue);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getIntensityLevel(minutes) {
  if (minutes <= 0) return 0;
  if (minutes < 20) return 1;
  if (minutes < 45) return 2;
  if (minutes < 90) return 3;
  return 4;
}

export async function getReadingCalendar(userId, yearParam, monthParam) {
  const now = new Date();
  const year = yearParam ? Number(yearParam) : now.getFullYear();
  const month = monthParam ? Number(monthParam) : now.getMonth() + 1;

  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    throw new AppError('Invalid year parameter.', 400);
  }
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new AppError('Invalid month parameter (1-12).', 400);
  }

  const yearPrefix = `${year}-`;
  const monthPrefix = `${year}-${String(month).padStart(2, '0')}-`;

  const [sessions, completedCatalogue, completedPersonal] = await Promise.all([
    ReadingSession.find({
      userId,
      date: { $regex: `^${yearPrefix}` },
    })
      .select('date durationMinutes pagesRead bookTitle')
      .lean(),
    UserBook.find({ userId, status: 'completed', completedAt: { $ne: null } })
      .populate('catalogueBookId', 'title')
      .lean(),
    Book.find({ userId, status: 'completed' })
      .select('title updatedAt')
      .lean(),
  ]);

  const dayMap = new Map();
  const ensureDay = (dateStr) => {
    if (!dayMap.has(dateStr)) {
      dayMap.set(dateStr, {
        date: dateStr,
        minutes: 0,
        pages: 0,
        sessions: 0,
        completedBooks: [],
      });
    }
    return dayMap.get(dateStr);
  };

  for (const s of sessions) {
    const entry = ensureDay(s.date);
    entry.minutes += s.durationMinutes || 0;
    entry.pages += s.pagesRead || 0;
    entry.sessions += 1;
  }

  for (const rec of completedCatalogue) {
    const dateStr = formatDateYMD(rec.completedAt);
    if (!dateStr.startsWith(yearPrefix)) continue;
    const entry = ensureDay(dateStr);
    entry.completedBooks.push(rec.catalogueBookId?.title || 'Catalogue book');
  }

  for (const book of completedPersonal) {
    const dateStr = formatDateYMD(book.updatedAt);
    if (!dateStr.startsWith(yearPrefix)) continue;
    const entry = ensureDay(dateStr);
    entry.completedBooks.push(book.title);
  }

  const heatmap = [...dayMap.values()]
    .map((d) => ({
      date: d.date,
      minutes: d.minutes,
      sessions: d.sessions,
      completedCount: d.completedBooks.length,
      level: getIntensityLevel(d.minutes),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const monthDays = [...dayMap.values()]
    .filter((d) => d.date.startsWith(monthPrefix))
    .map((d) => ({
      ...d,
      level: getIntensityLevel(d.minutes),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    year,
    month,
    monthDays,
    heatmap,
  };
}

export async function getDayActivity(userId, dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    throw new AppError('Date must use YYYY-MM-DD format.', 400);
  }

  const [sessions, completedCatalogue, completedPersonal] = await Promise.all([
    ReadingSession.find({ userId, date: dateStr }).sort({ createdAt: -1 }).lean(),
    UserBook.find({ userId, status: 'completed', completedAt: { $ne: null } })
      .populate('catalogueBookId', 'title author category')
      .lean(),
    Book.find({ userId, status: 'completed' })
      .select('title author updatedAt')
      .lean(),
  ]);

  const completedBooks = [];
  for (const rec of completedCatalogue) {
    if (formatDateYMD(rec.completedAt) === dateStr) {
      completedBooks.push({
        title: rec.catalogueBookId?.title || 'Catalogue book',
        author: rec.catalogueBookId?.author || '',
        source: 'catalogue',
      });
    }
  }
  for (const book of completedPersonal) {
    if (formatDateYMD(book.updatedAt) === dateStr) {
      completedBooks.push({
        title: book.title,
        author: book.author,
        source: 'personal',
      });
    }
  }

  const totalMinutes = sessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
  const totalPages = sessions.reduce((sum, s) => sum + (s.pagesRead || 0), 0);

  return {
    date: dateStr,
    sessions,
    completedBooks,
    summary: {
      totalMinutes,
      totalPages,
      sessionCount: sessions.length,
      completedCount: completedBooks.length,
    },
  };
}

export async function getActivityTimeline(userId, fromParam, toParam) {
  const fromDate = fromParam && /^\d{4}-\d{2}-\d{2}$/.test(fromParam) ? fromParam : null;
  const toDate = toParam && /^\d{4}-\d{2}-\d{2}$/.test(toParam) ? toParam : null;

  const [sessions, userBooks, reviews, notes, achievements] = await Promise.all([
    ReadingSession.find({ userId }).sort({ date: -1, createdAt: -1 }).limit(100).lean(),
    UserBook.find({ userId })
      .populate('catalogueBookId', 'title author')
      .sort({ updatedAt: -1 })
      .limit(100)
      .lean(),
    BookReview.find({ userId })
      .populate('catalogueBookId', 'title')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean(),
    BookNote.find({ userId })
      .populate('catalogueBookId', 'title')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean(),
    UserAchievement.find({ userId })
      .populate('achievementId', 'title description')
      .sort({ earnedAt: -1 })
      .lean(),
  ]);

  const events = [];

  for (const s of sessions) {
    events.push({
      id: `session-${s._id}`,
      type: 'reading_session',
      title: `Read "${s.bookTitle}"`,
      detail: `${s.durationMinutes} min${s.pagesRead ? ` · ${s.pagesRead} pages` : ''}`,
      date: s.date,
      timestamp: s.createdAt,
    });
  }

  for (const ub of userBooks) {
    const title = ub.catalogueBookId?.title || 'Catalogue book';
    const label =
      ub.status === 'completed'
        ? `Completed "${title}"`
        : ub.status === 'reading'
          ? `Started reading "${title}"`
          : `Saved "${title}" to Want to Read`;
    const eventTime = ub.status === 'completed' && ub.completedAt ? ub.completedAt : ub.updatedAt;
    events.push({
      id: `book-${ub._id}`,
      type: ub.status === 'completed' ? 'book_completed' : 'status_changed',
      title: label,
      detail: ub.catalogueBookId?.author || '',
      date: formatDateYMD(eventTime),
      timestamp: eventTime,
    });
  }

  for (const r of reviews) {
    events.push({
      id: `review-${r._id}`,
      type: 'review_added',
      title: `Reviewed "${r.catalogueBookId?.title || 'Book'}"`,
      detail: r.isPublic ? 'Public review' : 'Private review',
      date: formatDateYMD(r.createdAt),
      timestamp: r.createdAt,
    });
  }

  for (const n of notes) {
    events.push({
      id: `note-${n._id}`,
      type: 'note_created',
      title: `Added note "${n.title}"`,
      detail: n.catalogueBookId?.title || '',
      date: formatDateYMD(n.createdAt),
      timestamp: n.createdAt,
    });
  }

  for (const ua of achievements) {
    events.push({
      id: `ach-${ua._id}`,
      type: 'achievement_earned',
      title: `Earned badge: ${ua.achievementId?.title || 'Achievement'}`,
      detail: ua.achievementId?.description || '',
      date: formatDateYMD(ua.earnedAt),
      timestamp: ua.earnedAt,
    });
  }

  const filtered = events.filter((event) => {
    if (fromDate && event.date < fromDate) return false;
    if (toDate && event.date > toDate) return false;
    return true;
  });

  filtered.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });

  return filtered.slice(0, 100);
}

export async function getReadingStatistics(userId, yearParam) {
  const year = yearParam ? Number(yearParam) : new Date().getFullYear();
  const [sessions, userBookCompleted, personalCompleted] = await Promise.all([
    ReadingSession.find({ userId }).lean(),
    UserBook.countDocuments({ userId, status: 'completed' }),
    Book.countDocuments({ userId, status: 'completed' }),
  ]);

  const byDay = new Map();
  const monthly = Array.from({ length: 12 }, (_, idx) => ({
    month: idx + 1,
    minutes: 0,
    pages: 0,
    sessions: 0,
  }));

  let totalMinutes = 0;
  let totalPages = 0;

  for (const s of sessions) {
    totalMinutes += s.durationMinutes || 0;
    totalPages += s.pagesRead || 0;
    byDay.set(s.date, (byDay.get(s.date) || 0) + (s.durationMinutes || 0));

    const [sy, sm] = s.date.split('-').map(Number);
    if (sy === year && sm >= 1 && sm <= 12) {
      monthly[sm - 1].minutes += s.durationMinutes || 0;
      monthly[sm - 1].pages += s.pagesRead || 0;
      monthly[sm - 1].sessions += 1;
    }
  }

  let mostActiveDay = null;
  for (const [date, minutes] of byDay.entries()) {
    if (!mostActiveDay || minutes > mostActiveDay.minutes) {
      mostActiveDay = { date, minutes };
    }
  }

  const totalReadingDays = byDay.size;

  return {
    year,
    totalReadingDays,
    totalReadingHours: Number((totalMinutes / 60).toFixed(2)),
    totalMinutes,
    totalPages,
    booksCompleted: userBookCompleted + personalCompleted,
    averageDailyMinutes:
      totalReadingDays > 0 ? Math.round(totalMinutes / totalReadingDays) : 0,
    mostActiveDay,
    monthly,
  };
}
