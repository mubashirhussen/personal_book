import {
  createBook,
  deleteBookById,
  getBookById,
  listBooks,
  updateBookById,
} from '../services/bookService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createBookHandler = asyncHandler(async (req, res) => {
  const book = await createBook(req.user.id, req.body);

  res.status(201).json({
    success: true,
    message: 'Book added successfully.',
    data: { book },
  });
});

export const listBooksHandler = asyncHandler(async (req, res) => {
  const filters = {
    status: req.query.status,
    tag: req.query.tag,
  };

  const books = await listBooks(req.user.id, filters);

  res.status(200).json({
    success: true,
    data: {
      count: books.length,
      books,
    },
  });
});

export const getBookHandler = asyncHandler(async (req, res) => {
  const book = await getBookById(req.user.id, req.params.id);

  res.status(200).json({
    success: true,
    data: { book },
  });
});

export const updateBookHandler = asyncHandler(async (req, res) => {
  const book = await updateBookById(req.user.id, req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Book updated successfully.',
    data: { book },
  });
});

export const deleteBookHandler = asyncHandler(async (req, res) => {
  await deleteBookById(req.user.id, req.params.id);

  res.status(200).json({
    success: true,
    message: 'Book deleted successfully.',
  });
});
