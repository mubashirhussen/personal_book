import { Router } from 'express';
import {
  createBookHandler,
  deleteBookHandler,
  getBookHandler,
  listBooksHandler,
  updateBookHandler,
} from '../controllers/bookController.js';
import { protect } from '../middleware/protect.js';
import { validate } from '../middleware/validate.js';
import {
  bookIdParamSchema,
  createBookSchema,
  listBooksQuerySchema,
  updateBookSchema,
} from '../validators/bookValidator.js';

const router = Router();

router.use(protect);

router
  .route('/')
  .post(validate(createBookSchema), createBookHandler)
  .get(validate(listBooksQuerySchema), listBooksHandler);

router
  .route('/:id')
  .get(validate(bookIdParamSchema), getBookHandler)
  .put(validate(updateBookSchema), updateBookHandler)
  .delete(validate(bookIdParamSchema), deleteBookHandler);

export default router;
