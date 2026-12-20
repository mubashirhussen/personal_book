import {
  addMyBook,
  deleteMyBook,
  getCatalogueBookById,
  getCatalogueCategories,
  listCatalogue,
  listMyBooks,
  updateMyBookStatus,
} from '../services/catalogueService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listCatalogueHandler = asyncHandler(async (req, res) => {
  const result = await listCatalogue(req.user.id, req.query);

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getCatalogueBookHandler = asyncHandler(async (req, res) => {
  const book = await getCatalogueBookById(req.user.id, req.params.id);

  res.status(200).json({
    success: true,
    data: { book },
  });
});

export const getCatalogueCategoriesHandler = asyncHandler(async (req, res) => {
  const result = await getCatalogueCategories();

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const listMyBooksHandler = asyncHandler(async (req, res) => {
  const items = await listMyBooks(req.user.id, req.query);

  res.status(200).json({
    success: true,
    data: {
      count: items.length,
      items,
    },
  });
});

export const addMyBookHandler = asyncHandler(async (req, res) => {
  const item = await addMyBook(req.user.id, req.body);

  res.status(201).json({
    success: true,
    message: 'Book added to your reading list.',
    data: { item },
  });
});

export const updateMyBookStatusHandler = asyncHandler(async (req, res) => {
  const item = await updateMyBookStatus(req.user.id, req.params.id, req.body.status);

  res.status(200).json({
    success: true,
    message: 'Reading status updated.',
    data: { item },
  });
});

export const deleteMyBookHandler = asyncHandler(async (req, res) => {
  await deleteMyBook(req.user.id, req.params.id);

  res.status(200).json({
    success: true,
    message: 'Book removed from your reading list.',
  });
});
