import { z } from 'zod';

// Note creation/updating: only content is required and must have some text
export const createNoteSchema = z.object({
  content: z.string().min(1, 'Note content is required').max(2000, 'Note is too long'),
});

export const updateNoteSchema = z.object({
  content: z.string().min(1, 'Note content is required').max(2000, 'Note is too long'),
});
