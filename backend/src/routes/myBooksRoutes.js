import { Router } from 'express';
import {
  addMyBookHandler,
  deleteMyBookHandler,
  listMyBooksHandler,
  updateMyBookStatusHandler,
} from '../controllers/catalogueController.js';
import { protect } from '../middleware/protect.js';
import { validate } from '../middleware/validate.js';
import {
  addMyBookSchema,
  catalogueIdParamSchema,
  listMyBooksQuerySchema,
  updateMyBookStatusSchema,
} from '../validators/catalogueValidator.js';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(validate(listMyBooksQuerySchema), listMyBooksHandler)
  .post(validate(addMyBookSchema), addMyBookHandler);

router.patch(
  '/:id/status',
  validate(updateMyBookStatusSchema),
  updateMyBookStatusHandler
);

router.delete('/:id', validate(catalogueIdParamSchema), deleteMyBookHandler);

export default router;
