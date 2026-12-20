import { Book } from '../models/Book.js';
import { ReadingGoal } from '../models/ReadingGoal.js';
import { ReadingSession } from '../models/ReadingSession.js';
import { UserBook } from '../models/UserBook.js';
import { AppError } from '../utils/AppError.js';

function toUtcDayNumber(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function calculateStreaks(dateStrings, todayStr = getTodayDateString()) {
  const uniqueDays = [...new Set(dateStrings)]
    .map(toUtcDayNumber)
    .sort((a, b) => a - b);

  if (uniqueDays.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalActiveDays: 0,
    };
  }

  let longestStreak = 1;
  let running = 1;
  for (let i = 1; i < uniqueDays.length; i += 1) {
    if (uniqueDays[i] === uniqueDays[i - 1] + 1) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 1;
    }
  }

  const todayDay = toUtcDayNumber(todayStr);
  const lastDay = uniqueDays[uniqueDays.length - 1];
  let currentStreak = 0;

  // Current streak counts if the user read today or yesterday
  if (lastDay === todayDay || lastDay === todayDay - 1) {
    currentStreak = 1;
    for (let i = uniqueDays.length - 2; i >= 0; i -= 1) {
      if (uniqueDays[i] === uniqueDays[i + 1] - 1) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  return {
    currentStreak,
    longestStreak,
    totalActiveDays: uniqueDays.length,
  };
}

export async function listReadingGoals(userId) {
  return ReadingGoal.find({ userId })
    .sort({ year: -1, period: 1, month: -1 })
    .lean();
}

export async function upsertReadingGoal(userId, { period, year, month = null, target }) {
  const normalizedMonth = period === 'annual' ? null : month;

  const goal = await ReadingGoal.findOneAndUpdate(
    { userId, period, year, month: normalizedMonth },
    { $set: { target } },
    { upsert: true, returnDocument: 'after', runValidators: true }
  ).lean();

  return goal;
}

export async function updateReadingGoal(userId, goalId, target) {
  const goal = await ReadingGoal.findOneAndUpdate(
    { _id: goalId, userId },
    { $set: { target } },
    { returnDocument: 'after', runValidators: true }
  ).lean();

  if (!goal) {
    throw new AppError('Reading goal not found.', 404);
  }

  return goal;
}

export async function getReadingProgress(userId, yearParam, monthParam, todayParam) {
  const now = new Date();
  const year = yearParam ? Number(yearParam) : now.getFullYear();
  const month = monthParam ? Number(monthParam) : now.getMonth() + 1;
  const todayStr =
    todayParam && /^\d{4}-\d{2}-\d{2}$/.test(todayParam)
      ? todayParam
      : getTodayDateString();

  const [personalBooks, catalogueRecords, goals, sessions] = await Promise.all([
    Book.find({ userId }).select('status updatedAt createdAt').lean(),
    UserBook.find({ userId }).select('status completedAt updatedAt').lean(),
    ReadingGoal.find({ userId }).sort({ year: -1, month: -1 }).lean(),
    ReadingSession.find({ userId }).sort({ date: -1 }).lean(),
  ]);

  // Combine statuses (each document represents one distinct reading record — never double-counted)
  let totalCompleted = 0;
  let currentlyReading = 0;
  let wantToRead = 0;
  let annualCompleted = 0;
  let monthlyCompleted = 0;

  const monthlyBreakdown = Array.from({ length: 12 }, (_, idx) => ({
    month: idx + 1,
    completed: 0,
    minutes: 0,
  }));

  const countCompletion = (dateValue) => {
    if (!dateValue) return;
    const d = new Date(dateValue);
    if (d.getFullYear() === year) {
      annualCompleted += 1;
      monthlyBreakdown[d.getMonth()].completed += 1;
      if (d.getMonth() + 1 === month) {
        monthlyCompleted += 1;
      }
    }
  };

  for (const book of personalBooks) {
    if (book.status === 'completed') {
      totalCompleted += 1;
      countCompletion(book.updatedAt || book.createdAt);
    } else if (book.status === 'reading') {
      currentlyReading += 1;
    } else {
      wantToRead += 1;
    }
  }

  for (const rec of catalogueRecords) {
    if (rec.status === 'completed') {
      totalCompleted += 1;
      countCompletion(rec.completedAt || rec.updatedAt);
    } else if (rec.status === 'reading') {
      currentlyReading += 1;
    } else {
      wantToRead += 1;
    }
  }

  let totalMinutes = 0;
  let totalPages = 0;
  const sessionDates = [];

  for (const session of sessions) {
    totalMinutes += session.durationMinutes || 0;
    totalPages += session.pagesRead || 0;
    sessionDates.push(session.date);

    const [sy, sm] = session.date.split('-').map(Number);
    if (sy === year && sm >= 1 && sm <= 12) {
      monthlyBreakdown[sm - 1].minutes += session.durationMinutes || 0;
    }
  }

  const streaks = calculateStreaks(sessionDates, todayStr);

  const annualGoal = goals.find((g) => g.period === 'annual' && g.year === year) || null;
  const monthlyGoal =
    goals.find((g) => g.period === 'monthly' && g.year === year && g.month === month) ||
    null;

  const computeGoalSummary = (goal, completed) => {
    if (!goal) return null;
    const remaining = Math.max(0, goal.target - completed);
    const percentage = Number(Math.min(100, (completed / goal.target) * 100).toFixed(2));
    return {
      id: goal._id.toString(),
      target: goal.target,
      completed,
      remaining,
      percentage,
      year: goal.year,
      month: goal.month,
    };
  };

  return {
    year,
    month,
    counts: {
      totalCompleted,
      currentlyReading,
      wantToRead,
      annualCompleted,
      monthlyCompleted,
    },
    annualGoal: computeGoalSummary(annualGoal, annualCompleted),
    monthlyGoal: computeGoalSummary(monthlyGoal, monthlyCompleted),
    sessionsSummary: {
      totalSessions: sessions.length,
      totalMinutes,
      totalPages,
      averageMinutes:
        sessions.length > 0 ? Math.round(totalMinutes / sessions.length) : 0,
    },
    streaks,
    monthlyBreakdown,
  };
}

export async function createReadingSession(userId, payload) {
  return ReadingSession.create({
    userId,
    catalogueBookId: payload.catalogueBookId || null,
    bookTitle: payload.bookTitle,
    date: payload.date,
    durationMinutes: payload.durationMinutes,
    pagesRead: payload.pagesRead || 0,
    notes: payload.notes || '',
  });
}

export async function listReadingSessions(userId) {
  return ReadingSession.find({ userId }).sort({ date: -1, createdAt: -1 }).limit(100).lean();
}

export async function deleteReadingSession(userId, sessionId) {
  const deleted = await ReadingSession.findOneAndDelete({
    _id: sessionId,
    userId,
  }).lean();

  if (!deleted) {
    throw new AppError('Reading session not found.', 404);
  }

  return deleted;
}
