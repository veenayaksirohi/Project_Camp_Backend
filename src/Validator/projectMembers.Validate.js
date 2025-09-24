// validations/projectValidation.js
import { z } from 'zod';
import { isValidObjectId } from 'mongoose';
import { AvailableUserRole } from '../utils/constants.js';

// Custom ObjectId validator
const objectId = z
  .string()
  .refine((val) => isValidObjectId(val), { message: 'Invalid ObjectId format' });

export const addProjectMemberSchema = z.object({
  params: z.object({
    projectId: objectId,
  }),
  body: z.object({
    userId: objectId,
    role: z.enum(AvailableUserRole, {
      required_error: 'Role is required',
      invalid_type_error: `Role must be one of: ${AvailableUserRole.join(', ')}`,
    }),
  }),
});

export const updateProjectMemberRoleSchema = z.object({
  params: z.object({
    projectId: objectId,
    userId: objectId,
  }),
  body: z.object({
    role: z.enum(AvailableUserRole, {
      required_error: 'Role is required',
      invalid_type_error: `Role must be one of: ${AvailableUserRole.join(', ')}`,
    }),
  }),
});
