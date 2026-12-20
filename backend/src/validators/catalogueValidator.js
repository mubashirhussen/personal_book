import mongoose from 'mongoose';
import { z } from 'zod';
import { BOOK_STATUSES } from '../models/Book.js';
import { CATALOGUE_CATEGORIES } from '../models/CatalogueBook.js';

const objectIdSchema = z
  .string()
  .refine((val) => mongoose.isValidObjectId(val), {
    message: 'Invalid ID format.',
  });

const statusSchema = z
  .string()
  .trim()
  .transform((val) => val.toLowerCase())
  .refine((val) => BOOK_STATUSES.includes(val), {
    message: `Status must be one of: ${BOOK_STATUSES.join(', ')}.`,
  });

export const catalogueIdParamSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
});

export const listCatalogueQuerySchema = z.object({
  query: z.object({
    q: z.string().trim().max(100, 'Search query is too long.').optional(),
    category: z
      .string()
      .trim()
      .refine((val) => val === '' || CATALOGUE_CATEGORIES.includes(val), {
        message: 'Invalid category filter.',
      })
      .optional(),
    status: z
      .string()
      .trim()
      .transform((val) => val.toLowerCase())
      .refine((val) => val === '' || BOOK_STATUSES.includes(val), {
        message: `Status must be one of: ${BOOK_STATUSES.join(', ')}.`,
      })
      .optional(),
    sort: z
      .enum(['title', 'year-desc', 'year-asc', 'recent'])
      .optional(),
    page: z
      .string()
      .optional()
      .transform((val) => (val ? Number.parseInt(val, 10) : 1))
      .refine((val) => Number.isInteger(val) && val >= 1, {
        message: 'page must be a positive integer.',
      }),
    limit: z
      .string()
      .optional()
      .transform((val) => (val ? Number.parseInt(val, 10) : 18))
      .refine((val) => Number.isInteger(val) && val >= 1 && val <= 50, {
        message: 'limit must be an integer between 1 and 50.',
      }),
  }),
});

export const listMyBooksQuerySchema = z.object({
  query: z.object({
    status: z
      .string()
      .trim()
      .transform((val) => val.toLowerCase())
      .refine((val) => val === '' || BOOK_STATUSES.includes(val), {
        message: `Status must be one of: ${BOOK_STATUSES.join(', ')}.`,
      })
      .optional(),
    category: z
      .string()
      .trim()
      .refine((val) => val === '' || CATALOGUE_CATEGORIES.includes(val), {
        message: 'Invalid category filter.',
      })
      .optional(),
  }),
});

export const addMyBookSchema = z.object({
  body: z.object({
    catalogueBookId: objectIdSchema,
    status: statusSchema.optional(),
  }),
});

export const updateMyBookStatusSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    status: statusSchema,
  }),
});
