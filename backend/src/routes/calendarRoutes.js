import { Router } from 'express';
import {
  activityTimelineHandler,
  calendarHandler,
  dayActivityHandler,
  readingStatisticsHandler,
} from '../controllers/calendarController.js';
import { protect } from '../middleware/protect.js';

export const readingCalendarRouter = Router();
readingCalendarRouter.use(protect);
readingCalendarRouter.get('/', calendarHandler);
readingCalendarRouter.get('/day/:date', dayActivityHandler);

export const readingActivityRouter = Router();
readingActivityRouter.use(protect);
readingActivityRouter.get('/', activityTimelineHandler);

export const readingStatisticsRouter = Router();
readingStatisticsRouter.use(protect);
readingStatisticsRouter.get('/', readingStatisticsHandler);
