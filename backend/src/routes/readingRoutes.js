import { Router } from 'express';
import {
  createGoalHandler,
  createSessionHandler,
  deleteSessionHandler,
  getProgressHandler,
  listGoalsHandler,
  listSessionsHandler,
  updateGoalHandler,
} from '../controllers/readingController.js';
import { protect } from '../middleware/protect.js';
import { validate } from '../middleware/validate.js';
import {
  createReadingGoalSchema,
  createReadingSessionSchema,
  readingIdParamSchema,
  updateReadingGoalSchema,
} from '../validators/readingValidator.js';

export const readingGoalsRouter = Router();
readingGoalsRouter.use(protect);
readingGoalsRouter
  .route('/')
  .get(listGoalsHandler)
  .post(validate(createReadingGoalSchema), createGoalHandler);
readingGoalsRouter.put(
  '/:id',
  validate(updateReadingGoalSchema),
  updateGoalHandler
);

export const readingProgressRouter = Router();
readingProgressRouter.use(protect);
readingProgressRouter.get('/', getProgressHandler);

export const readingSessionsRouter = Router();
readingSessionsRouter.use(protect);
readingSessionsRouter
  .route('/')
  .get(listSessionsHandler)
  .post(validate(createReadingSessionSchema), createSessionHandler);
readingSessionsRouter.delete(
  '/:id',
  validate(readingIdParamSchema),
  deleteSessionHandler
);
