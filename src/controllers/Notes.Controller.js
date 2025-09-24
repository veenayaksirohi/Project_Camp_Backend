/*
  Notes.Controller.js
  -------------------
  Controller for project notes operations: listing, creating, updating,
  and deleting notes within a project.

  Purpose: Keep request handlers focused and return ApiResponse/ApiError consistently.
  Author: project maintainer
  Modified: 2025-09-24
*/

// ====================================================================================================================
// NOTES CONTROLLER
// ====================================================================================================================

import { asyncHandler } from '../utils/AsyncHandler.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import { ProjectMember, ProjectNote } from '../models/index.js';
import { UserRolesEnum } from '../utils/constants.js';

//====================================================================================================================

/**
 * List project notes
 * @route GET /api/v1/notes/:projectId
 * @access Private (Members only)
 * @description Retrieves all notes for a specific project
 */
export const listProjectNotes = asyncHandler(async (req, res) => {
  const { projectId: targetProjectId } = req.params;
  const authenticatedUserId = req.user._id;

  // Check user is project member (any role)
  const userMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: targetProjectId,
  });
  if (!userMembership) {
    throw new ApiError(403, 'You are not a member of this project');
  }

  // Get all notes for project
  const projectNotes = await ProjectNote.find({ project: targetProjectId }).populate(
    'createdBy',
    'username email fullName avatar',
  );

  return res
    .status(200)
    .json(new ApiResponse(200, 'Project notes fetched successfully', projectNotes));
});

//====================================================================================================================

/**
 * Create project note
 * @route POST /api/v1/notes/:projectId
 * @access Private (Admin only)
 * @description Creates a new note within a project
 */
export const createProjectNote = asyncHandler(async (req, res) => {
  const { projectId: targetProjectId } = req.params;
  const authenticatedUserId = req.user._id;
  const { content: noteContent } = req.body;

  // Only Admin can create notes
  const adminMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: targetProjectId,
    role: UserRolesEnum.ADMIN,
  });
  if (!adminMembership) {
    throw new ApiError(403, 'Only Admins can create notes');
  }

  // Validate content here or via Zod middleware
  const createdNote = await ProjectNote.create({
    project: targetProjectId,
    createdBy: authenticatedUserId,
    content: noteContent,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, 'Project note created successfully', createdNote));
});

//====================================================================================================================

/**
 * Get note details
 * @route GET /api/v1/notes/:projectId/n/:noteId
 * @access Private (Members only)
 * @description Retrieves detailed information for a specific note
 */
export const getProjectNoteDetails = asyncHandler(async (req, res) => {
  const { projectId: targetProjectId, noteId: requestedNoteId } = req.params;
  const authenticatedUserId = req.user._id;

  // Membership check (any role)
  const userMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: targetProjectId,
  });
  if (!userMembership) {
    throw new ApiError(403, 'You are not a member of this project');
  }

  const requestedNote = await ProjectNote.findOne({
    _id: requestedNoteId,
    project: targetProjectId,
  }).populate('createdBy', 'username email fullName avatar');

  if (!requestedNote) {
    throw new ApiError(404, 'Note not found');
  }

  return res
    .status(200)
    .json(new ApiResponse(200, 'Note details fetched successfully', requestedNote));
});

//====================================================================================================================

/**
 * Update project note
 * @route PUT /api/v1/notes/:projectId/n/:noteId
 * @access Private (Admin only)
 * @description Updates note content and details
 */
export const updateProjectNote = asyncHandler(async (req, res) => {
  const { projectId: targetProjectId, noteId: noteToUpdateId } = req.params;
  const authenticatedUserId = req.user._id;
  const { content: updatedNoteContent } = req.body;

  // Only Admin can update notes
  const adminMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: targetProjectId,
    role: UserRolesEnum.ADMIN,
  });
  if (!adminMembership) {
    throw new ApiError(403, 'Only Admins can update notes');
  }

  const updatedNote = await ProjectNote.findOneAndUpdate(
    { _id: noteToUpdateId, project: targetProjectId },
    { content: updatedNoteContent },
    { new: true, runValidators: true },
  );
  if (!updatedNote) {
    throw new ApiError(404, 'Note not found');
  }

  return res
    .status(200)
    .json(new ApiResponse(200, 'Project note updated successfully', updatedNote));
});

//====================================================================================================================

/**
 * Delete project note
 * @route DELETE /api/v1/notes/:projectId/n/:noteId
 * @access Private (Admin only)
 * @description Permanently deletes a note from the project
 */
export const deleteProjectNote = asyncHandler(async (req, res) => {
  const { projectId: targetProjectId, noteId: noteToDeleteId } = req.params;
  const authenticatedUserId = req.user._id;

  // Only Admin can delete notes
  const adminMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: targetProjectId,
    role: UserRolesEnum.ADMIN,
  });
  if (!adminMembership) {
    throw new ApiError(403, 'Only Admins can delete notes');
  }

  const deletedNote = await ProjectNote.findOneAndDelete({
    _id: noteToDeleteId,
    project: targetProjectId,
  });
  if (!deletedNote) {
    throw new ApiError(404, 'Note not found');
  }

  return res.status(200).json(new ApiResponse(200, 'Project note deleted successfully', null));
});
