import {
  getActivityTimeline,
  getDayActivity,
  getReadingCalendar,
  getReadingStatistics,
} from '../services/calendarService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const calendarHandler = asyncHandler(async (req, res) => {
  const data = await getReadingCalendar(
    req.user.id,
    req.query.year,
    req.query.month
  );
  res.status(200).json({ success: true, data });
});

export const dayActivityHandler = asyncHandler(async (req, res) => {
  const data = await getDayActivity(req.user.id, req.params.date);
  res.status(200).json({ success: true, data });
});

export const activityTimelineHandler = asyncHandler(async (req, res) => {
  const items = await getActivityTimeline(
    req.user.id,
    req.query.from,
    req.query.to
  );
  res.status(200).json({ success: true, data: { items } });
});

export const readingStatisticsHandler = asyncHandler(async (req, res) => {
  const data = await getReadingStatistics(req.user.id, req.query.year);
  res.status(200).json({ success: true, data });
});
