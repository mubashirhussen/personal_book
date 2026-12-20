import mongoose from 'mongoose';
import { z } from 'zod';
import { CATALOGUE_CATEGORIES } from '../models/CatalogueBook.js';

const objectIdSchema = z
  .string()
  .refine((val) => mongoose.isValidObjectId(val), { message: 'Invalid ID format.' });

const urlSchema = z
  .string()
  .trim()
  .refine((val) => val === '' || /^https?:\/\/.+/.test(val), {
    message: 'Cover image must be a valid http(s) URL.',
  })
  .nullable()
  .optional();

const currentYear = new Date().getFullYear() + 1;

export const adminBookIdParamSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
});

export const adminBookBodyFields = {
  title: z
    .string({ required_error: 'Title is required.' })
    .trim()
    .min(1, 'Title is required.')
    .max(200, 'Title cannot exceed 200 characters.'),
  author: z
    .string({ required_error: 'Author is required.' })
    .trim()
    .min(1, 'Author is required.')
    .max(150, 'Author cannot exceed 150 characters.'),
  category: z.enum(CATALOGUE_CATEGORIES, {
    errorMap: () => ({ message: 'Invalid catalogue category.' }),
  }),
  description: z.string().trim().max(1500).optional().default(''),
  isbn: z.string().trim().max(20).nullable().optional(),
  publishedYear: z
    .union([z.number().int().min(1400).max(currentYear), z.null()])
    .optional(),
  coverImage: urlSchema,
};

export const createAdminBookSchema = z.object({
  body: z.object(adminBookBodyFields),
});

export const updateAdminBookSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z
    .object({
      title: adminBookBodyFields.title.optional(),
      author: adminBookBodyFields.author.optional(),
      category: adminBookBodyFields.category.optional(),
      description: z.string().trim().max(1500).optional(),
      isbn: z.string().trim().max(20).nullable().optional(),
      publishedYear: adminBookBodyFields.publishedYear,
      coverImage: urlSchema,
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'Provide at least one field to update.',
    }),
});

export const adminListCatalogueSchema = z.object({
  query: z.object({
    q: z.string().trim().max(100).optional(),
    category: z
      .string()
      .trim()
      .refine((v) => v === '' || CATALOGUE_CATEGORIES.includes(v), {
        message: 'Invalid category.',
      })
      .optional(),
    includeArchived: z.enum(['true', 'false']).optional(),
    page: z
      .string()
      .optional()
      .transform((v) => (v ? Number.parseInt(v, 10) : 1))
      .refine((v) => Number.isInteger(v) && v >= 1),
    limit: z
      .string()
      .optional()
      .transform((v) => (v ? Number.parseInt(v, 10) : 20))
      .refine((v) => Number.isInteger(v) && v >= 1 && v <= 100),
  }),
});

export const bulkImportSchema = z.object({
  body: z.object({
    books: z
      .array(z.record(z.string(), z.any()))
      .min(1, 'Provide at least one book record to import.')
      .max(1000, 'Bulk import supports up to 1000 records per request.'),
  }),
});
