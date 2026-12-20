import mongoose from 'mongoose';
import { CATALOGUE_CATEGORIES, CatalogueBook } from '../models/CatalogueBook.js';
import { UserBook } from '../models/UserBook.js';
import { AppError } from '../utils/AppError.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getSortOption(sortKey) {
  switch (sortKey) {
    case 'year-desc':
      return { publishedYear: -1, title: 1 };
    case 'year-asc':
      return { publishedYear: 1, title: 1 };
    case 'recent':
      return { createdAt: -1 };
    case 'title':
    default:
      return { title: 1 };
  }
}

export async function listCatalogue(userId, queryParams = {}) {
  const {
    q = '',
    category = '',
    status = '',
    sort = 'title',
    page = 1,
    limit = 18,
  } = queryParams;

  const filter = { isArchived: { $ne: true } };

  if (category) {
    filter.category = category;
  }

  if (q) {
    const safeRegex = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: safeRegex }, { author: safeRegex }];
  }

  // If filtering by the authenticated user's reading status, restrict to their UserBook IDs
  if (status) {
    const matchingRecords = await UserBook.find({ userId, status })
      .select('catalogueBookId')
      .lean();
    const bookIds = matchingRecords.map((record) => record.catalogueBookId);
    filter._id = { $in: bookIds };
  }

  const sortOption = getSortOption(sort);
  const skip = (page - 1) * limit;

  const [total, books] = await Promise.all([
    CatalogueBook.countDocuments(filter),
    CatalogueBook.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .lean(),
  ]);

  // Attach authenticated user's reading record status to each returned book
  const bookIds = books.map((book) => book._id);
  const userRecords =
    bookIds.length > 0
      ? await UserBook.find({
          userId,
          catalogueBookId: { $in: bookIds },
        })
          .select('_id catalogueBookId status updatedAt')
          .lean()
      : [];

  const recordByBookId = new Map(
    userRecords.map((record) => [
      record.catalogueBookId.toString(),
      {
        id: record._id.toString(),
        status: record.status,
        updatedAt: record.updatedAt,
      },
    ])
  );

  const items = books.map((book) => ({
    ...book,
    readingRecord: recordByBookId.get(book._id.toString()) || null,
  }));

  return {
    items,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getCatalogueBookById(userId, bookId) {
  const book = await CatalogueBook.findById(bookId).lean();

  if (!book) {
    throw new AppError('Catalogue book not found.', 404);
  }

  const record = await UserBook.findOne({
    userId,
    catalogueBookId: book._id,
  })
    .select('_id status updatedAt')
    .lean();

  return {
    ...book,
    readingRecord: record
      ? {
          id: record._id.toString(),
          status: record.status,
          updatedAt: record.updatedAt,
        }
      : null,
  };
}

export async function getCatalogueCategories() {
  const aggregated = await CatalogueBook.aggregate([
    { $match: { isArchived: { $ne: true } } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);

  const countsByCategory = new Map(
    aggregated.map((entry) => [entry._id, entry.count])
  );

  const categories = CATALOGUE_CATEGORIES.map((name) => ({
    name,
    count: countsByCategory.get(name) || 0,
  }));

  const totalBooks = categories.reduce((sum, item) => sum + item.count, 0);

  return {
    totalBooks,
    categories,
  };
}

export async function listMyBooks(userId, filters = {}) {
  const { status = '', category = '' } = filters;

  const query = { userId };
  if (status) {
    query.status = status;
  }

  const records = await UserBook.find(query)
    .populate({
      path: 'catalogueBookId',
      match: category ? { category } : {},
    })
    .sort({ updatedAt: -1 })
    .lean();

  // Filter out records whose populated book didn't match the category filter
  return records
    .filter((record) => record.catalogueBookId)
    .map((record) => ({
      id: record._id.toString(),
      status: record.status,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      book: record.catalogueBookId,
    }));
}

export async function addMyBook(userId, { catalogueBookId, status = 'want-to-read' }) {
  const catalogueBook = await CatalogueBook.findOne({
    _id: catalogueBookId,
    isArchived: { $ne: true },
  }).lean();
  if (!catalogueBook) {
    throw new AppError('Catalogue book not found.', 404);
  }

  const existing = await UserBook.findOne({
    userId,
    catalogueBookId: new mongoose.Types.ObjectId(catalogueBookId),
  }).lean();

  if (existing) {
    throw new AppError(
      'This book is already in your personal reading list.',
      409
    );
  }

  const record = await UserBook.create({
    userId,
    catalogueBookId,
    status,
    completedAt: status === 'completed' ? new Date() : null,
  });

  return {
    id: record._id.toString(),
    status: record.status,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    book: catalogueBook,
  };
}

export async function updateMyBookStatus(userId, recordId, status) {
  const existing = await UserBook.findOne({ _id: recordId, userId }).lean();
  if (!existing) {
    throw new AppError('Reading record not found.', 404);
  }

  let completedAt = existing.completedAt || null;
  if (status === 'completed' && !completedAt) {
    completedAt = new Date();
  } else if (status !== 'completed') {
    completedAt = null;
  }

  const record = await UserBook.findOneAndUpdate(
    { _id: recordId, userId },
    { $set: { status, completedAt } },
    { returnDocument: 'after', runValidators: true }
  )
    .populate('catalogueBookId')
    .lean();

  if (!record) {
    throw new AppError('Reading record not found.', 404);
  }

  return {
    id: record._id.toString(),
    status: record.status,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    book: record.catalogueBookId,
  };
}

export async function deleteMyBook(userId, recordId) {
  const record = await UserBook.findOneAndDelete({ _id: recordId, userId }).lean();

  if (!record) {
    throw new AppError('Reading record not found.', 404);
  }

  return record;
}
