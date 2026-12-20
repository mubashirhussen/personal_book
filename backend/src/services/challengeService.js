import { Achievement } from '../models/Achievement.js';
import { Book } from '../models/Book.js';
import { Challenge } from '../models/Challenge.js';
import { ReadingSession } from '../models/ReadingSession.js';
import { UserAchievement } from '../models/UserAchievement.js';
import { UserBook } from '../models/UserBook.js';
import { UserChallenge } from '../models/UserChallenge.js';
import { AppError } from '../utils/AppError.js';

const DEFAULT_CHALLENGES = [
  {
    slug: 'monthly-5-books',
    title: 'Read 5 Books This Month',
    description: 'Complete 5 books within the current month.',
    type: 'books_completed',
    target: 5,
    category: null,
    period: 'month',
  },
  {
    slug: 'yearly-12-books',
    title: 'Complete 12 Books This Year',
    description: 'Build a steady habit by finishing 12 books this year.',
    type: 'books_completed',
    target: 12,
    category: null,
    period: 'year',
  },
  {
    slug: 'programming-3-books',
    title: 'Programming Sprint (3 Books)',
    description: 'Complete 3 books from Programming and Software Development.',
    type: 'category_books',
    target: 3,
    category: 'Programming and Software Development',
    period: 'year',
  },
  {
    slug: 'explore-5-categories',
    title: 'Explore 5 Categories',
    description: 'Complete at least one book from 5 different categories.',
    type: 'distinct_categories',
    target: 5,
    category: null,
    period: 'year',
  },
  {
    slug: 'streak-7-days',
    title: '7-Day Reading Streak',
    description: 'Log reading sessions on 7 consecutive days.',
    type: 'streak',
    target: 7,
    category: null,
    period: 'year',
  },
];

const DEFAULT_ACHIEVEMENTS = [
  {
    slug: 'first-book',
    title: 'First Book',
    description: 'Complete your first book.',
    ruleType: 'books_completed',
    threshold: 1,
  },
  {
    slug: 'bookworm-10',
    title: 'Bookworm',
    description: 'Complete 10 books.',
    ruleType: 'books_completed',
    threshold: 10,
  },
  {
    slug: 'reading-champion-25',
    title: 'Reading Champion',
    description: 'Complete 25 books.',
    ruleType: 'books_completed',
    threshold: 25,
  },
  {
    slug: 'knowledge-seeker-50',
    title: 'Knowledge Seeker',
    description: 'Complete 50 books.',
    ruleType: 'books_completed',
    threshold: 50,
  },
  {
    slug: 'century-reader-100',
    title: 'Century Reader',
    description: 'Complete 100 books.',
    ruleType: 'books_completed',
    threshold: 100,
  },
  {
    slug: 'consistent-reader-7',
    title: 'Consistent Reader',
    description: 'Maintain a 7-day reading streak.',
    ruleType: 'streak',
    threshold: 7,
  },
  {
    slug: 'category-explorer-5',
    title: 'Category Explorer',
    description: 'Complete books from 5 different categories.',
    ruleType: 'distinct_categories',
    threshold: 5,
  },
];

async function ensureDefaults() {
  const now = new Date();
  const year = now.getFullYear();
  const monthStart = new Date(Date.UTC(year, now.getMonth(), 1));
  const monthEnd = new Date(Date.UTC(year, now.getMonth() + 1, 0, 23, 59, 59));
  const yearStart = new Date(Date.UTC(year, 0, 1));
  const yearEnd = new Date(Date.UTC(year, 11, 31, 23, 59, 59));

  await Promise.all([
    ...DEFAULT_CHALLENGES.map((c) =>
      Challenge.updateOne(
        { slug: c.slug },
        {
          $setOnInsert: {
            slug: c.slug,
            title: c.title,
            description: c.description,
            type: c.type,
            target: c.target,
            category: c.category,
            startDate: c.period === 'month' ? monthStart : yearStart,
            endDate: c.period === 'month' ? monthEnd : yearEnd,
          },
        },
        { upsert: true }
      )
    ),
    ...DEFAULT_ACHIEVEMENTS.map((a) =>
      Achievement.updateOne(
        { slug: a.slug },
        { $setOnInsert: a },
        { upsert: true }
      )
    ),
  ]);
}

function getLongestStreak(dateStrings) {
  const uniqueDays = [...new Set(dateStrings)]
    .map((str) => {
      const [y, m, d] = str.split('-').map(Number);
      return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
    })
    .sort((a, b) => a - b);

  if (uniqueDays.length === 0) return 0;
  let longest = 1;
  let running = 1;
  for (let i = 1; i < uniqueDays.length; i += 1) {
    if (uniqueDays[i] === uniqueDays[i - 1] + 1) {
      running += 1;
      if (running > longest) longest = running;
    } else {
      running = 1;
    }
  }
  return longest;
}

async function computeUserMetrics(userId) {
  const [personalCompleted, userBookCompleted, sessions] = await Promise.all([
    Book.find({ userId, status: 'completed' }).select('updatedAt').lean(),
    UserBook.find({ userId, status: 'completed' })
      .populate('catalogueBookId', 'category')
      .lean(),
    ReadingSession.find({ userId }).select('date').lean(),
  ]);

  const completedBooksCount = personalCompleted.length + userBookCompleted.length;
  const distinctCategories = new Set();
  const categoryCompletedCounts = new Map();

  for (const record of userBookCompleted) {
    const cat = record.catalogueBookId?.category;
    if (cat) {
      distinctCategories.add(cat);
      categoryCompletedCounts.set(cat, (categoryCompletedCounts.get(cat) || 0) + 1);
    }
  }

  const longestStreak = getLongestStreak(sessions.map((s) => s.date));

  return {
    completedBooksCount,
    distinctCategoriesCount: distinctCategories.size,
    categoryCompletedCounts,
    longestStreak,
    personalCompleted,
    userBookCompleted,
  };
}

function computeChallengeProgress(challenge, metrics) {
  if (challenge.type === 'streak') {
    return metrics.longestStreak;
  }
  if (challenge.type === 'distinct_categories') {
    return metrics.distinctCategoriesCount;
  }
  if (challenge.type === 'category_books' && challenge.category) {
    return metrics.categoryCompletedCounts.get(challenge.category) || 0;
  }

  // books_completed within challenge date window
  const startMs = new Date(challenge.startDate).getTime();
  const endMs = new Date(challenge.endDate).getTime();

  let count = 0;
  for (const b of metrics.personalCompleted) {
    const t = new Date(b.updatedAt || Date.now()).getTime();
    if (t >= startMs && t <= endMs) count += 1;
  }
  for (const ub of metrics.userBookCompleted) {
    const t = new Date(ub.completedAt || ub.updatedAt || Date.now()).getTime();
    if (t >= startMs && t <= endMs) count += 1;
  }
  return count;
}

export async function evaluateAndGetAchievements(userId) {
  await ensureDefaults();
  const [achievements, metrics, existing] = await Promise.all([
    Achievement.find({}).sort({ ruleType: 1, threshold: 1 }).lean(),
    computeUserMetrics(userId),
    UserAchievement.find({ userId }).lean(),
  ]);

  const earnedMap = new Map(
    existing.map((e) => [e.achievementId.toString(), e.earnedAt])
  );

  for (const ach of achievements) {
    const id = ach._id.toString();
    if (earnedMap.has(id)) continue;

    let current = 0;
    if (ach.ruleType === 'books_completed') current = metrics.completedBooksCount;
    else if (ach.ruleType === 'streak') current = metrics.longestStreak;
    else if (ach.ruleType === 'distinct_categories') {
      current = metrics.distinctCategoriesCount;
    }

    if (current >= ach.threshold) {
      const saved = await UserAchievement.findOneAndUpdate(
        { userId, achievementId: ach._id },
        { $setOnInsert: { userId, achievementId: ach._id, earnedAt: new Date() } },
        { upsert: true, returnDocument: 'after' }
      ).lean();
      earnedMap.set(id, saved.earnedAt);
    }
  }

  return achievements.map((ach) => {
    const earnedAt = earnedMap.get(ach._id.toString()) || null;
    return {
      id: ach._id.toString(),
      slug: ach.slug,
      title: ach.title,
      description: ach.description,
      ruleType: ach.ruleType,
      threshold: ach.threshold,
      earned: Boolean(earnedAt),
      earnedAt,
    };
  });
}

export async function listChallenges(userId) {
  await ensureDefaults();
  const [challenges, joined, metrics] = await Promise.all([
    Challenge.find({}).sort({ endDate: 1 }).lean(),
    UserChallenge.find({ userId }).lean(),
    computeUserMetrics(userId),
  ]);

  const joinedMap = new Map(joined.map((j) => [j.challengeId.toString(), j]));

  return challenges.map((ch) => {
    const id = ch._id.toString();
    const membership = joinedMap.get(id) || null;
    const progress = computeChallengeProgress(ch, metrics);
    const completed = progress >= ch.target;

    return {
      id,
      slug: ch.slug,
      title: ch.title,
      description: ch.description,
      type: ch.type,
      target: ch.target,
      category: ch.category,
      startDate: ch.startDate,
      endDate: ch.endDate,
      joined: Boolean(membership),
      progress: Math.min(progress, ch.target),
      rawProgress: progress,
      percentage: Number(Math.min(100, (progress / ch.target) * 100).toFixed(1)),
      completed,
      completedAt: membership?.completedAt || null,
    };
  });
}

export async function joinChallenge(userId, challengeId) {
  await ensureDefaults();
  const challenge = await Challenge.findById(challengeId).lean();
  if (!challenge) {
    throw new AppError('Challenge not found.', 404);
  }

  const metrics = await computeUserMetrics(userId);
  const progress = computeChallengeProgress(challenge, metrics);
  const completedAt = progress >= challenge.target ? new Date() : null;

  await UserChallenge.findOneAndUpdate(
    { userId, challengeId },
    { $setOnInsert: { userId, challengeId, joinedAt: new Date(), completedAt } },
    { upsert: true }
  );
}

export async function leaveChallenge(userId, challengeId) {
  const deleted = await UserChallenge.findOneAndDelete({
    userId,
    challengeId,
  }).lean();
  if (!deleted) {
    throw new AppError('Challenge participation not found.', 404);
  }
}

export async function listMyChallenges(userId) {
  const all = await listChallenges(userId);
  return all.filter((c) => c.joined);
}
