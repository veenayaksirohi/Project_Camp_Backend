import { Router } from 'express';
import {
  listProjectNotes,
  createProjectNote as createNote,
  getProjectNoteDetails as getNoteDetails,
  updateProjectNote as updateNote,
  deleteProjectNote as deleteNote,
} from '../controllers/Notes.Controller.js';

import authenticate from '../middleware/Auth.Middleware.js';
import { validate } from '../middleware/Validation.Middleware.js';
import { createNoteSchema, updateNoteSchema } from '../Validator/notes.Validate.js';

const router = Router();

// List project notes
router.get('/:projectId', authenticate, listProjectNotes);

// Create note (admin only)
router.post('/:projectId', authenticate, validate(createNoteSchema), createNote);

// Get note details
router.get('/:projectId/n/:noteId', authenticate, getNoteDetails);

// Update note
router.put('/:projectId/n/:noteId', authenticate, validate(updateNoteSchema), updateNote);

// Delete note
router.delete('/:projectId/n/:noteId', authenticate, deleteNote);

export default router;
