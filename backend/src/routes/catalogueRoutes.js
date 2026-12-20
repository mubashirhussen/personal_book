import { Router } from 'express';
import {
  getCatalogueBookHandler,
  getCatalogueCategoriesHandler,
  listCatalogueHandler,
} from '../controllers/catalogueController.js';
import { protect } from '../middleware/protect.js';
import { validate } from '../middleware/validate.js';
import {
  catalogueIdParamSchema,
  listCatalogueQuerySchema,
} from '../validators/catalogueValidator.js';

const router = Router();

router.use(protect);

router.get('/categories', getCatalogueCategoriesHandler);
router.get('/', validate(listCatalogueQuerySchema), listCatalogueHandler);
router.get('/:id', validate(catalogueIdParamSchema), getCatalogueBookHandler);

export default router;
