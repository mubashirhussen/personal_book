import {
  createReadingSession,
  deleteReadingSession,
  getReadingProgress,
  listReadingGoals,
  listReadingSessions,
  updateReadingGoal,
  upsertReadingGoal,
} from '../services/readingService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listGoalsHandler = asyncHandler(async (req, res) => {
  const goals = await listReadingGoals(req.user.id);
  res.status(200).json({ success: true, data: { goals } });
});

export const createGoalHandler = asyncHandler(async (req, res) => {
  const goal = await upsertReadingGoal(req.user.id, req.body);
  res.status(201).json({
    success: true,
    message: 'Reading goal saved.',
    data: { goal },
  });
});

export const updateGoalHandler = asyncHandler(async (req, res) => {
  const goal = await updateReadingGoal(req.user.id, req.params.id, req.body.target);
  res.status(200).json({
    success: true,
    message: 'Reading goal updated.',
    data: { goal },
  });
});

export const getProgressHandler = asyncHandler(async (req, res) => {
  const data = await getReadingProgress(
    req.user.id,
    req.query.year,
    req.query.month,
    req.query.today
  );
  res.status(200).json({ success: true, data });
});

export const createSessionHandler = asyncHandler(async (req, res) => {
  const session = await createReadingSession(req.user.id, req.body);
  res.status(201).json({
    success: true,
    message: 'Reading session logged.',
    data: { session },
  });
});

export const listSessionsHandler = asyncHandler(async (req, res) => {
  const sessions = await listReadingSessions(req.user.id);
  res.status(200).json({ success: true, data: { sessions } });
});

export const deleteSessionHandler = asyncHandler(async (req, res) => {
  await deleteReadingSession(req.user.id, req.params.id);
  res.status(200).json({ success: true, message: 'Reading session deleted.' });
});
