import { Router } from 'express';
import {
  dismissRecommendationHandler,
  popularBooksHandler,
  recommendationsHandler,
  similarBooksHandler,
  trendingBooksHandler,
} from '../controllers/recommendationController.js';
import { protect } from '../middleware/protect.js';
import { validate } from '../middleware/validate.js';
import { bookIdParamSchema } from '../validators/communityValidator.js';

const router = Router();

router.use(protect);

router.get('/', recommendationsHandler);
router.get('/popular', popularBooksHandler);
router.get('/trending', trendingBooksHandler);
router.get('/similar/:bookId', validate(bookIdParamSchema), similarBooksHandler);
router.post('/:bookId/dismiss', validate(bookIdParamSchema), dismissRecommendationHandler);

export default router;
