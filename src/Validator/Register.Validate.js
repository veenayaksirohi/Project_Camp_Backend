// src/schemas/userSchemas.js
import { z } from 'zod';

export const userRegistrationSchema = z.object({
  username: z
    .string({ required_error: 'Username is required' })
    .min(3, 'Username must be at least 3 characters')
    .max(25, "Username can't be over 25 characters")
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only have letters, numbers, and underscores'),
  email: z
    .string({ required_error: 'Email is required' })
    .email('Please enter a valid email address'),
  password: z
    .string({ required_error: 'Password is required' })
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[a-z]/, 'Password must contain a lowercase letter')
    .regex(/[0-9]/, 'Password must contain a number')
    .regex(/[^a-zA-Z0-9]/, 'Password must contain a special character'),
  fullName: z.string().min(1, 'Full name is required').max(100, 'Full name too long').optional(),
});
