import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import adminRoutes from './adminRoutes.js';
import authRoutes from './authRoutes.js';
import bookRoutes from './bookRoutes.js';
import catalogueRoutes from './catalogueRoutes.js';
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

export default router;
