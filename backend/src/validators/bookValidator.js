import mongoose from 'mongoose';
import { z } from 'zod';
import { BOOK_STATUSES } from '../models/Book.js';

const objectIdSchema = z
  .string()
  .refine((val) => mongoose.isValidObjectId(val), {
    message: 'Invalid book ID format.',
  });

const tagsSchema = z
  .array(
    z
      .string({ invalid_type_error: 'Each tag must be a string.' })
      .trim()
      .min(1, 'Each tag must be between 1 and 30 characters.')
      .max(30, 'Each tag must be between 1 and 30 characters.'),
    { invalid_type_error: 'Tags must be an array of strings.' }
  )
  .max(10, 'A book may have at most 10 tags.');

const statusSchema = z
  .string()
  .trim()
  .transform((val) => val.toLowerCase())
  .refine((val) => BOOK_STATUSES.includes(val), {
    message: `Status must be one of: ${BOOK_STATUSES.join(', ')}.`,
  });

export const bookIdParamSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
});

export const createBookSchema = z.object({
  body: z.object({
    title: z
      .string({ required_error: 'Title is required.' })
      .trim()
      .min(1, 'Title is required.')
      .max(150, 'Title cannot exceed 150 characters.'),
    author: z
      .string({ required_error: 'Author is required.' })
      .trim()
      .min(1, 'Author is required.')
      .max(100, 'Author cannot exceed 100 characters.'),
    tags: tagsSchema.optional(),
    status: statusSchema.optional(),
  }),
});

export const updateBookSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z
    .object({
      title: z
        .string()
        .trim()
        .min(1, 'Title cannot be empty.')
        .max(150, 'Title cannot exceed 150 characters.')
        .optional(),
      author: z
        .string()
        .trim()
        .min(1, 'Author cannot be empty.')
        .max(100, 'Author cannot exceed 100 characters.')
        .optional(),
      tags: tagsSchema.optional(),
      status: statusSchema.optional(),
    })
    .refine(
      (data) =>
        data.title !== undefined ||
        data.author !== undefined ||
        data.tags !== undefined ||
        data.status !== undefined,
      {
        message: 'Provide at least one field to update: title, author, tags, status.',
      }
    ),
});

export const listBooksQuerySchema = z.object({
  query: z.object({
    status: z
      .string()
      .trim()
      .transform((val) => val.toLowerCase())
      .refine((val) => val === '' || BOOK_STATUSES.includes(val), {
        message: `Status must be one of: ${BOOK_STATUSES.join(', ')}.`,
      })
      .optional(),
    tag: z
      .string()
      .trim()
      .transform((val) => val.toLowerCase())
      .refine((val) => val.length <= 30, {
        message: 'Tag filter cannot exceed 30 characters.',
      })
      .optional(),
  }),
});
