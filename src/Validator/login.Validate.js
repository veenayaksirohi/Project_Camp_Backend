import { z } from 'zod';

export const loginSchema = z
  .object({
    username: z.string().optional(),
    email: z.string().email('Please enter a valid email address').optional(),
    password: z.string({ required_error: 'Password is required' }),
  })
  .refine((data) => data.username || data.email, {
    message: 'Either username or email is required',
    path: ['username', 'email'],
  });
