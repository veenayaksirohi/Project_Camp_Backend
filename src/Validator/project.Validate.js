// validations/projectValidation.js
import { z } from 'zod';

export const createProjectSchema = z.object({
  name: z
    .string({
      required_error: 'Project name is required',
      invalid_type_error: 'Project name must be a string',
    })
    .min(1, 'Project name cannot be empty')
    .max(100, 'Project name cannot exceed 100 characters')
    .trim()
    .refine((projectName) => projectName.length > 0, 'Project name cannot be only whitespace'),

  description: z
    .string()
    .max(500, 'Project description cannot exceed 500 characters')
    .trim()
    .optional()
    .or(z.literal('')),
});

export const updateProjectSchema = z.object({
  name: z
    .string()
    .min(1, 'Project name cannot be empty')
    .max(100, 'Project name cannot exceed 100 characters')
    .trim()
    .optional(),

  description: z
    .string()
    .max(500, 'Project description cannot exceed 500 characters')
    .trim()
    .optional(),
});
