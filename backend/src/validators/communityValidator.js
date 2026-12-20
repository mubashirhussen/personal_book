import mongoose from 'mongoose';
import { z } from 'zod';

const objectIdSchema = z
  .string()
  .refine((val) => mongoose.isValidObjectId(val), { message: 'Invalid ID format.' });

export const idParamSchema = z.object({
  params: z.object({ id: objectIdSchema }),
});

export const bookIdParamSchema = z.object({
  params: z.object({ bookId: objectIdSchema }),
});

export const upsertRatingSchema = z.object({
  body: z.object({
    catalogueBookId: objectIdSchema,
    rating: z.number().int().min(1).max(5),
  }),
});

export const createReviewSchema = z.object({
  body: z.object({
    catalogueBookId: objectIdSchema,
    content: z.string().trim().min(3).max(2000),
    isPublic: z.boolean().optional().default(false),
  }),
});

export const updateReviewSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z
    .object({
      content: z.string().trim().min(3).max(2000).optional(),
      isPublic: z.boolean().optional(),
    })
    .refine((d) => d.content !== undefined || d.isPublic !== undefined, {
      message: 'Provide content or isPublic to update.',
    }),
});

export const createNoteSchema = z.object({
  body: z.object({
    catalogueBookId: objectIdSchema,
    title: z.string().trim().min(1).max(120),
    content: z.string().trim().min(1).max(3000),
    pageNumber: z.number().int().min(1).max(20000).nullable().optional(),
  }),
});

export const updateNoteSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z
    .object({
      title: z.string().trim().min(1).max(120).optional(),
      content: z.string().trim().min(1).max(3000).optional(),
      pageNumber: z.number().int().min(1).max(20000).nullable().optional(),
    })
    .refine((d) => Object.keys(d).length > 0, {
      message: 'Provide at least one field to update.',
    }),
});

export const createHighlightSchema = z.object({
  body: z.object({
    catalogueBookId: objectIdSchema,
    text: z.string().trim().min(1).max(1500),
    pageNumber: z.number().int().min(1).max(20000).nullable().optional(),
    comment: z.string().trim().max(500).optional().default(''),
  }),
});

export const updateHighlightSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z
    .object({
      text: z.string().trim().min(1).max(1500).optional(),
      pageNumber: z.number().int().min(1).max(20000).nullable().optional(),
      comment: z.string().trim().max(500).optional(),
    })
    .refine((d) => Object.keys(d).length > 0, {
      message: 'Provide at least one field to update.',
    }),
});
