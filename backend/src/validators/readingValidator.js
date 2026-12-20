import mongoose from 'mongoose';
import { z } from 'zod';

const objectIdSchema = z
  .string()
  .refine((val) => mongoose.isValidObjectId(val), { message: 'Invalid ID format.' });

export const readingIdParamSchema = z.object({
  params: z.object({ id: objectIdSchema }),
});

export const createReadingGoalSchema = z.object({
  body: z
    .object({
      period: z.enum(['annual', 'monthly']),
      year: z.number().int().min(2000).max(2100),
      month: z.number().int().min(1).max(12).nullable().optional(),
      target: z.number().int().min(1).max(1000),
    })
    .refine(
      (data) =>
        (data.period === 'annual' && (data.month === null || data.month === undefined)) ||
        (data.period === 'monthly' && typeof data.month === 'number'),
      {
        message: 'Monthly goals require a month (1–12); annual goals must omit month.',
      }
    ),
});

export const updateReadingGoalSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z.object({
    target: z.number().int().min(1).max(1000),
  }),
});

export const createReadingSessionSchema = z.object({
  body: z.object({
    catalogueBookId: objectIdSchema.nullable().optional(),
    bookTitle: z.string().trim().min(1, 'Book title is required.').max(200),
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format.'),
    durationMinutes: z.number().int().min(1).max(1440),
    pagesRead: z.number().int().min(0).max(5000).optional().default(0),
    notes: z.string().trim().max(500).optional().default(''),
  }),
});
