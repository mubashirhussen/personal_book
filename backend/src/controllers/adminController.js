import {
  archiveAdminBook,
  bulkImportBooks,
  createAdminBook,
  getAdminDashboard,
  listAdminCatalogue,
  restoreAdminBook,
  updateAdminBook,
} from '../services/adminService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const adminDashboardHandler = asyncHandler(async (req, res) => {
  const data = await getAdminDashboard();
  res.status(200).json({ success: true, data });
});

export const adminListCatalogueHandler = asyncHandler(async (req, res) => {
  const data = await listAdminCatalogue(req.query);
  res.status(200).json({ success: true, data });
});

export const adminCreateBookHandler = asyncHandler(async (req, res) => {
  const book = await createAdminBook(req.body);
  res.status(201).json({
    success: true,
    message: 'Catalogue book created.',
    data: { book },
  });
});

export const adminUpdateBookHandler = asyncHandler(async (req, res) => {
  const book = await updateAdminBook(req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Catalogue book updated.',
    data: { book },
  });
});

export const adminDeleteOrArchiveHandler = asyncHandler(async (req, res) => {
  const result = await archiveAdminBook(req.params.id);
  const message =
    result.action === 'archived'
      ? `Book archived safely (${result.readingRecordCount} user reading record(s) preserved).`
      : 'Catalogue book permanently deleted.';
  res.status(200).json({ success: true, message, data: result });
});

export const adminRestoreBookHandler = asyncHandler(async (req, res) => {
  const book = await restoreAdminBook(req.params.id);
  res.status(200).json({
    success: true,
    message: 'Catalogue book restored.',
    data: { book },
  });
});

export const adminBulkImportHandler = asyncHandler(async (req, res) => {
  const summary = await bulkImportBooks(req.body.books);
  res.status(200).json({
    success: true,
    message: 'Bulk import completed.',
    data: summary,
  });
});
