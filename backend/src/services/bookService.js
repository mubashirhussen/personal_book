import { Book, BOOK_STATUSES } from '../models/Book.js';
import { AppError } from '../utils/AppError.js';
import { normalizeTags } from '../utils/normalizeTags.js';

function pickBookFields(payload) {
  const fields = {};

  if (Object.prototype.hasOwnProperty.call(payload, 'title')) {
    fields.title = payload.title;
  }
  if (Object.prototype.hasOwnProperty.call(payload, 'author')) {
    fields.author = payload.author;
  }
  if (Object.prototype.hasOwnProperty.call(payload, 'tags')) {
    fields.tags = normalizeTags(payload.tags);
  }
  if (Object.prototype.hasOwnProperty.call(payload, 'status')) {
    fields.status = payload.status;
  }

  return fields;
}

export async function createBook(userId, payload) {
  const data = pickBookFields(payload);

  const book = await Book.create({
    ...data,
    userId,
  });

  return book;
}

export async function listBooks(userId, filters = {}) {
  const query = { userId };

  if (filters.status && BOOK_STATUSES.includes(filters.status)) {
    query.status = filters.status;
  }

  if (typeof filters.tag === 'string' && filters.tag.trim() !== '') {
    query.tags = filters.tag.trim().toLowerCase();
  }

  return Book.find(query).sort({ createdAt: -1 });
}

export async function getBookById(userId, bookId) {
  const book = await Book.findOne({ _id: bookId, userId });

  if (!book) {
    throw new AppError('Book not found.', 404);
  }

  return book;
}

export async function updateBookById(userId, bookId, payload) {
  const updates = pickBookFields(payload);

  const book = await Book.findOneAndUpdate(
    { _id: bookId, userId },
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  );

  if (!book) {
    throw new AppError('Book not found.', 404);
  }

  return book;
}

export async function deleteBookById(userId, bookId) {
  const book = await Book.findOneAndDelete({ _id: bookId, userId });

  if (!book) {
    throw new AppError('Book not found.', 404);
  }

  return book;
}
