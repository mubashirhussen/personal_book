import { Router } from 'express';
import {
  adminBulkImportHandler,
  adminCreateBookHandler,
  adminDashboardHandler,
  adminDeleteOrArchiveHandler,
  adminListCatalogueHandler,
  adminRestoreBookHandler,
  adminUpdateBookHandler,
} from '../controllers/adminController.js';
import { protect } from '../middleware/protect.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { validate } from '../middleware/validate.js';
import {
  adminBookIdParamSchema,
  adminListCatalogueSchema,
  bulkImportSchema,
  createAdminBookSchema,
  updateAdminBookSchema,
} from '../validators/adminValidator.js';

const router = Router();

router.use(protect, requireAdmin);

router.get('/dashboard', adminDashboardHandler);
router.post('/catalogue/import', validate(bulkImportSchema), adminBulkImportHandler);
router
  .route('/catalogue')
  .get(validate(adminListCatalogueSchema), adminListCatalogueHandler)
  .post(validate(createAdminBookSchema), adminCreateBookHandler);
router
  .route('/catalogue/:id')
  .put(validate(updateAdminBookSchema), adminUpdateBookHandler)
  .delete(validate(adminBookIdParamSchema), adminDeleteOrArchiveHandler);
router.patch(
  '/catalogue/:id/restore',
  validate(adminBookIdParamSchema),
  adminRestoreBookHandler
);

export default router;
