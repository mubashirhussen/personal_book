import { CATALOGUE_CATEGORIES, CatalogueBook } from '../models/CatalogueBook.js';
import { UserBook } from '../models/UserBook.js';
import { AppError } from '../utils/AppError.js';

function makeSourceKey(title, author) {
  const norm = (val) =>
    String(val || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  return `${norm(title)}::${norm(author)}`;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getAdminDashboard() {
  const [totalBooks, archivedBooks, categoryCounts, recentBooks, quality] =
    await Promise.all([
      CatalogueBook.countDocuments({ isArchived: { $ne: true } }),
      CatalogueBook.countDocuments({ isArchived: true }),
      CatalogueBook.aggregate([
        { $match: { isArchived: { $ne: true } } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
      CatalogueBook.find({ isArchived: { $ne: true } })
        .sort({ createdAt: -1 })
        .limit(8)
        .select('title author category publishedYear coverImage createdAt')
        .lean(),
      CatalogueBook.aggregate([
        { $match: { isArchived: { $ne: true } } },
        {
          $group: {
            _id: null,
            missingDescription: {
              $sum: {
                $cond: [{ $or: [{ $eq: ['$description', ''] }, { $eq: ['$description', null] }] }, 1, 0],
              },
            },
            missingCover: {
              $sum: {
                $cond: [{ $or: [{ $eq: ['$coverImage', ''] }, { $eq: ['$coverImage', null] }] }, 1, 0],
              },
            },
            missingIsbn: {
              $sum: {
                $cond: [{ $or: [{ $eq: ['$isbn', ''] }, { $eq: ['$isbn', null] }] }, 1, 0],
              },
            },
            missingYear: {
              $sum: {
                $cond: [{ $eq: ['$publishedYear', null] }, 1, 0],
              },
            },
          },
        },
      ]),
    ]);

  const countMap = new Map(categoryCounts.map((c) => [c._id, c.count]));

  return {
    totalBooks,
    archivedBooks,
    totalCategories: CATALOGUE_CATEGORIES.length,
    byCategory: CATALOGUE_CATEGORIES.map((name) => ({
      category: name,
      count: countMap.get(name) || 0,
    })),
    recentlyAdded: recentBooks,
    dataQuality: quality[0] || {
      missingDescription: 0,
      missingCover: 0,
      missingIsbn: 0,
      missingYear: 0,
    },
  };
}

export async function listAdminCatalogue(queryParams = {}) {
  const {
    q = '',
    category = '',
    includeArchived = 'false',
    page = 1,
    limit = 20,
  } = queryParams;

  const filter = {};
  if (includeArchived !== 'true') {
    filter.isArchived = { $ne: true };
  }
  if (category) {
    filter.category = category;
  }
  if (q) {
    const safeRegex = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: safeRegex }, { author: safeRegex }];
  }

  const skip = (page - 1) * limit;
  const [total, items] = await Promise.all([
    CatalogueBook.countDocuments(filter),
    CatalogueBook.find(filter)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
  ]);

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

export async function createAdminBook(payload) {
  const sourceKey = makeSourceKey(payload.title, payload.author);
  const existing = await CatalogueBook.findOne({ sourceKey }).lean();
  if (existing) {
    throw new AppError('A catalogue book with this title and author already exists.', 409);
  }

  return CatalogueBook.create({
    title: payload.title,
    author: payload.author,
    category: payload.category,
    description: payload.description || '',
    isbn: payload.isbn || null,
    publishedYear: payload.publishedYear ?? null,
    coverImage: payload.coverImage || null,
    sourceKey,
    isArchived: false,
  });
}

export async function updateAdminBook(bookId, payload) {
  const existing = await CatalogueBook.findById(bookId);
  if (!existing) {
    throw new AppError('Catalogue book not found.', 404);
  }

  const allowed = [
    'title',
    'author',
    'category',
    'description',
    'isbn',
    'publishedYear',
    'coverImage',
  ];

  for (const field of allowed) {
    if (Object.prototype.hasOwnProperty.call(payload, field)) {
      existing[field] = payload[field] === '' ? null : payload[field];
    }
  }

  if (existing.description === null) existing.description = '';
  existing.sourceKey = makeSourceKey(existing.title, existing.author);

  await existing.save();
  return existing;
}

export async function archiveAdminBook(bookId) {
  const book = await CatalogueBook.findById(bookId);
  if (!book) {
    throw new AppError('Catalogue book not found.', 404);
  }

  const readingRecordCount = await UserBook.countDocuments({
    catalogueBookId: book._id,
  });

  // Safe delete: archive if referenced by any user reading records, preserving user history
  if (readingRecordCount > 0) {
    book.isArchived = true;
    await book.save();
    return {
      action: 'archived',
      readingRecordCount,
      book,
    };
  }

  await CatalogueBook.deleteOne({ _id: book._id });
  return {
    action: 'deleted',
    readingRecordCount: 0,
    book,
  };
}

export async function restoreAdminBook(bookId) {
  const book = await CatalogueBook.findByIdAndUpdate(
    bookId,
    { $set: { isArchived: false } },
    { returnDocument: 'after' }
  );
  if (!book) {
    throw new AppError('Catalogue book not found.', 404);
  }
  return book;
}

export async function bulkImportBooks(rawBooks) {
  const currentYear = new Date().getFullYear() + 1;
  let inserted = 0;
  let updated = 0;
  let skipped = 0;
  let failed = 0;
  const invalidRecords = [];
  const seenKeys = new Set();

  for (let i = 0; i < rawBooks.length; i += 1) {
    const raw = rawBooks[i] || {};
    const title = typeof raw.title === 'string' ? raw.title.trim() : '';
    const author = typeof raw.author === 'string' ? raw.author.trim() : '';
    const category = typeof raw.category === 'string' ? raw.category.trim() : '';

    if (!title || !author || !CATALOGUE_CATEGORIES.includes(category)) {
      failed += 1;
      invalidRecords.push({
        index: i,
        title: title || null,
        reason: 'Missing or invalid title, author, or category.',
      });
      continue;
    }

    const sourceKey = makeSourceKey(title, author);
    if (seenKeys.has(sourceKey)) {
      skipped += 1;
      continue;
    }
    seenKeys.add(sourceKey);

    const parsedYear =
      raw.publishedYear !== undefined && raw.publishedYear !== null && raw.publishedYear !== ''
        ? Number(raw.publishedYear)
        : null;
    const validYear =
      parsedYear !== null &&
      Number.isInteger(parsedYear) &&
      parsedYear >= 1400 &&
      parsedYear <= currentYear
        ? parsedYear
        : null;

    const coverImage =
      typeof raw.coverImage === 'string' && /^https?:\/\/.+/.test(raw.coverImage.trim())
        ? raw.coverImage.trim()
        : null;

    try {
      const result = await CatalogueBook.updateOne(
        { sourceKey },
        {
          $set: {
            title: title.slice(0, 200),
            author: author.slice(0, 150),
            category,
            description:
              typeof raw.description === 'string'
                ? raw.description.trim().slice(0, 1500)
                : '',
            isbn:
              typeof raw.isbn === 'string' && raw.isbn.trim()
                ? raw.isbn.trim().slice(0, 20)
                : null,
            publishedYear: validYear,
            coverImage,
          },
          $setOnInsert: {
            sourceKey,
            isArchived: false,
          },
        },
        { upsert: true }
      );

      if (result.upsertedCount > 0) inserted += 1;
      else if (result.modifiedCount > 0) updated += 1;
      else skipped += 1;
    } catch (error) {
      if (error.code === 11000) {
        skipped += 1;
      } else {
        failed += 1;
        invalidRecords.push({ index: i, title, reason: error.message });
      }
    }
  }

  return {
    totalReceived: rawBooks.length,
    inserted,
    updated,
    skipped,
    failed,
    invalidRecords: invalidRecords.slice(0, 50),
  };
}
