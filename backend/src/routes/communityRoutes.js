import { Router } from 'express';
import {
  createHighlightHandler,
  createNoteHandler,
  createReviewHandler,
  deleteHighlightHandler,
  deleteNoteHandler,
  deleteRatingHandler,
  deleteReviewHandler,
  getRatingSummaryHandler,
  listBookReviewsHandler,
  listHighlightsHandler,
  listMyReviewsHandler,
  listNotesHandler,
  updateHighlightHandler,
  updateNoteHandler,
  updateReviewHandler,
  upsertRatingHandler,
} from '../controllers/communityController.js';
import { protect } from '../middleware/protect.js';
import { validate } from '../middleware/validate.js';
import {
  bookIdParamSchema,
  createHighlightSchema,
  createNoteSchema,
  createReviewSchema,
  idParamSchema,
  updateHighlightSchema,
  updateNoteSchema,
  updateReviewSchema,
  upsertRatingSchema,
} from '../validators/communityValidator.js';

export const ratingsRouter = Router();
ratingsRouter.use(protect);
ratingsRouter.post('/', validate(upsertRatingSchema), upsertRatingHandler);
ratingsRouter.get('/book/:bookId', validate(bookIdParamSchema), getRatingSummaryHandler);
ratingsRouter.delete('/book/:bookId', validate(bookIdParamSchema), deleteRatingHandler);

export const reviewsRouter = Router();
reviewsRouter.use(protect);
reviewsRouter.get('/mine', listMyReviewsHandler);
reviewsRouter.get('/book/:bookId', validate(bookIdParamSchema), listBookReviewsHandler);
reviewsRouter.post('/', validate(createReviewSchema), createReviewHandler);
reviewsRouter
  .route('/:id')
  .put(validate(updateReviewSchema), updateReviewHandler)
  .delete(validate(idParamSchema), deleteReviewHandler);

export const notesRouter = Router();
notesRouter.use(protect);
notesRouter.get('/book/:bookId', validate(bookIdParamSchema), listNotesHandler);
notesRouter.post('/', validate(createNoteSchema), createNoteHandler);
notesRouter
  .route('/:id')
  .put(validate(updateNoteSchema), updateNoteHandler)
  .delete(validate(idParamSchema), deleteNoteHandler);

export const highlightsRouter = Router();
highlightsRouter.use(protect);
highlightsRouter.get('/book/:bookId', validate(bookIdParamSchema), listHighlightsHandler);
highlightsRouter.post('/', validate(createHighlightSchema), createHighlightHandler);
highlightsRouter
  .route('/:id')
  .put(validate(updateHighlightSchema), updateHighlightHandler)
  .delete(validate(idParamSchema), deleteHighlightHandler);
