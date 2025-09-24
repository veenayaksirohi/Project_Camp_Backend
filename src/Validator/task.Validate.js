import { AvailableTaskStatuses } from '../utils/constants.js';

import { z } from 'zod';

// For MongoDB ObjectId; you can use z.string().length(24) if you want stricter checks
const objectId = z.string().refine((val) => val.length === 24, {
  message: 'Invalid ObjectId format',
});

export const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(120, 'Title too long').trim(),
  description: z.string().max(1000, 'Description too long').optional(),
  // project: objectId, // Must be present in backend logic
  assignedTo: objectId,
  assignedBy: objectId.optional(),
  status: z.enum(AvailableTaskStatuses).optional(), // Default set in Mongoose model
  attachments: z
    .array(
      z.object({
        url: z.string().url('Attachment URL must be valid'),
        mimetype: z.string().min(1, 'MIME type required'),
        size: z.number().int().nonnegative(),
      }),
    )
    .optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(120, 'Title too long').trim().optional(),
  description: z.string().max(1000, 'Description too long').optional(),
  assignedTo: objectId.optional(),
  status: z.enum(AvailableTaskStatuses).optional(),
  attachments: z
    .array(
      z.object({
        url: z.string().url('Attachment URL must be valid'),
        mimetype: z.string().min(1, 'MIME type required'),
        size: z.number().int().nonnegative(),
      }),
    )
    .optional(),
});
