import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import adminRoutes from './adminRoutes.js';
import authRoutes from './authRoutes.js';
import bookRoutes from './bookRoutes.js';
import {
  readingActivityRouter,
  readingCalendarRouter,
  readingStatisticsRouter,
} from './calendarRoutes.js';
import catalogueRoutes from './catalogueRoutes.js';
import {
  achievementsRouter,
  challengesRouter,
  myAchievementsRouter,
  myChallengesRouter,
} from './challengeRoutes.js';
import {
  highlightsRouter,
  notesRouter,
  ratingsRouter,
  reviewsRouter,
} from './communityRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import myBooksRoutes from './myBooksRoutes.js';
import {
  readingGoalsRouter,
  readingProgressRouter,
  readingSessionsRouter,
} from './readingRoutes.js';
import recommendationRoutes from './recommendationRoutes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/auth', authRoutes);
router.use('/books', bookRoutes);
router.use('/catalogue', catalogueRoutes);
router.use('/my-books', myBooksRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/admin', adminRoutes);
router.use('/reading-goals', readingGoalsRouter);
router.use('/reading-progress', readingProgressRouter);
router.use('/reading-sessions', readingSessionsRouter);
router.use('/ratings', ratingsRouter);
router.use('/reviews', reviewsRouter);
router.use('/notes', notesRouter);
router.use('/highlights', highlightsRouter);
router.use('/recommendations', recommendationRoutes);
router.use('/challenges', challengesRouter);
router.use('/my-challenges', myChallengesRouter);
router.use('/achievements', achievementsRouter);
router.use('/my-achievements', myAchievementsRouter);
router.use('/reading-calendar', readingCalendarRouter);
router.use('/reading-activity', readingActivityRouter);
router.use('/reading-statistics', readingStatisticsRouter);

export default router;
