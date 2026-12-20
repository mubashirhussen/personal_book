import { Router } from 'express';
import { getDashboardHandler } from '../controllers/dashboardController.js';
import { protect } from '../middleware/protect.js';

const router = Router();

router.use(protect);
router.get('/', getDashboardHandler);

export default router;
