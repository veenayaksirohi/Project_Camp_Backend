import { z } from 'zod';

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ required_error: 'Current password is required' })
      .min(8, 'Current password must be at least 8 characters'),
    newPassword: z
      .string({ required_error: 'New password is required' })
      .min(8, 'New password must be at least 8 characters')
      .regex(/[A-Z]/, 'New password must contain an uppercase letter')
      .regex(/[a-z]/, 'New password must contain a lowercase letter')
      .regex(/[0-9]/, 'New password must contain a number')
      .regex(/[^a-zA-Z0-9]/, 'New password must contain a special character'),
    confirmPassword: z.string({ required_error: 'Confirm password is required' }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'], // set which field the error attaches to
  });
