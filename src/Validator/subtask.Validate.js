import { z } from 'zod';

// Create Subtask validation schema
export const createSubtaskSchema = z.object({
  title: z
    .string()
    .min(1, 'Subtask title is required')
    .max(120, 'Subtask title cannot exceed 120 characters')
    .trim(),
  isCompleted: z.boolean().optional(),
});

// Update Subtask validation schema (either field, both optional)
export const updateSubtaskSchema = z.object({
  title: z
    .string()
    .min(1, 'Subtask title cannot be empty')
    .max(120, 'Subtask title cannot exceed 120 characters')
    .trim()
    .optional(),
  isCompleted: z.boolean().optional(),
});
