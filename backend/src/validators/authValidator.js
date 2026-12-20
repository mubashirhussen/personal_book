import { z } from 'zod';

const emailSchema = z
  .string({ required_error: 'Email is required.' })
  .trim()
  .min(1, 'Email is required.')
  .email('Please provide a valid email address.')
  .transform((val) => val.toLowerCase());

export const registerSchema = z.object({
  body: z.object({
    name: z
      .string({ required_error: 'Name is required.' })
      .trim()
      .min(2, 'Name must be between 2 and 60 characters.')
      .max(60, 'Name must be between 2 and 60 characters.'),
    email: emailSchema,
    password: z
      .string({ required_error: 'Password is required.' })
      .min(8, 'Password must be between 8 and 72 characters.')
      .max(72, 'Password must be between 8 and 72 characters.'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: emailSchema,
    password: z
      .string({ required_error: 'Password is required.' })
      .min(1, 'Password is required.'),
  }),
});
