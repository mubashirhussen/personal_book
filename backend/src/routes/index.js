import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import authRoutes from './authRoutes.js';
import bookRoutes from './bookRoutes.js';
import catalogueRoutes from './catalogueRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import myBooksRoutes from './myBooksRoutes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/auth', authRoutes);
router.use('/books', bookRoutes);
router.use('/catalogue', catalogueRoutes);
router.use('/my-books', myBooksRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
