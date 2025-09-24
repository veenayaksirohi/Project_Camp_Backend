/*
  Task.Controller.js
  ------------------
  Controller for task and subtask operations: listing, creating, updating,
  deleting tasks and subtasks within a project.

  Purpose: Keep request handlers focused and return ApiResponse/ApiError consistently.
  Author: project maintainer
  Modified: 2025-09-24
*/

// ====================================================================================================================
// TASK CONTROLLER
// ====================================================================================================================

import { asyncHandler } from '../utils/AsyncHandler.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import { ProjectMember, Task, Subtask } from '../models/index.js';
import { UserRolesEnum } from '../utils/constants.js';
import mongoose from 'mongoose';

//====================================================================================================================

/**
 * List project tasks
 * @route GET /api/v1/tasks/:projectId
 * @access Private (Members only)
 * @description Retrieves all tasks for a specific project
 */
export const getProjectTasks = asyncHandler(async (req, res) => {
  let { projectId: targetProjectId } = req.params;
  targetProjectId = String(targetProjectId || '').trim();

  if (!mongoose.Types.ObjectId.isValid(targetProjectId)) {
    throw new ApiError(400, 'Invalid projectId');
  }
  const authenticatedUserId = req.user._id;

  // Check if user is a project member (role-based security)
  const userMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: targetProjectId,
  });
  if (!userMembership) {
    throw new ApiError(403, 'You are not a member of this project');
  }

  // Find all tasks for the project, populate assigned users
  const projectTasks = await Task.find({ project: targetProjectId })
    .populate('assignedTo', 'username email fullName avatar')
    .populate('assignedBy', 'username email fullName avatar');

  return res
    .status(200)
    .json(new ApiResponse(200, 'Project tasks fetched successfully', projectTasks));
});

//====================================================================================================================

/**
 * Create project task
 * @route POST /api/v1/tasks/:projectId
 * @access Private (Admin/Project Admin only)
 * @description Creates a new task within a project
 */
export const createNewProjectTask = asyncHandler(async (req, res) => {
  let { projectId: targetProjectId } = req.params;
  targetProjectId = String(targetProjectId || '').trim();

  if (!mongoose.Types.ObjectId.isValid(targetProjectId)) {
    throw new ApiError(400, 'Invalid projectId');
  }
  const authenticatedUserId = req.user._id;
  const {
    title: taskTitle,
    description: taskDescription,
    assignedTo: taskAssignedTo,
    attachments: taskAttachments,
  } = req.body;

  // Only Admin/Project Admin can create tasks
  const adminMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: targetProjectId,
    role: { $in: [UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN] },
  });
  if (!adminMembership) {
    throw new ApiError(403, 'Only Admins or Project Admins can create tasks');
  }

  // Validate title (required by schema), can add further validation as needed

  // Create the task
  const createdProjectTask = await Task.create({
    title: taskTitle,
    description: taskDescription,
    project: targetProjectId,
    assignedTo: taskAssignedTo,
    assignedBy: authenticatedUserId,
    attachments: taskAttachments,
  });

  // Optionally, populate assignedTo/assignedBy for response
  const populatedCreatedTask = await Task.findById(createdProjectTask._id)
    .populate('assignedTo', 'username email fullName avatar')
    .populate('assignedBy', 'username email fullName avatar');

  return res
    .status(201)
    .json(new ApiResponse(201, 'Project task created successfully', populatedCreatedTask));
});

//====================================================================================================================

/**
 * Get task details
 * @route GET /api/v1/tasks/:projectId/t/:taskId
 * @access Private (Members only)
 * @description Retrieves detailed information for a specific task
 */
export const getProjectTaskDetails = asyncHandler(async (req, res) => {
  let { projectId: targetProjectId, taskId: requestedTaskId } = req.params;
  targetProjectId = String(targetProjectId || '').trim();
  requestedTaskId = String(requestedTaskId || '').trim();

  if (
    !mongoose.Types.ObjectId.isValid(targetProjectId) ||
    !mongoose.Types.ObjectId.isValid(requestedTaskId)
  ) {
    throw new ApiError(400, 'Invalid projectId or taskId');
  }
  const authenticatedUserId = req.user._id;

  // Check if user is a member of the project (role-based)
  const userMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: targetProjectId,
  });
  if (!userMembership) {
    throw new ApiError(403, 'You are not a member of this project');
  }

  // Find the specific task by ID & project match
  const requestedTask = await Task.findOne({ _id: requestedTaskId, project: targetProjectId })
    .populate('assignedTo', 'username email fullName avatar')
    .populate('assignedBy', 'username email fullName avatar');

  if (!requestedTask) {
    console.debug(`Task lookup failed - taskId=${requestedTaskId} projectId=${targetProjectId}`);
    throw new ApiError(
      404,
      `Task not found for id ${requestedTaskId} in project ${targetProjectId}`,
    );
  }

  return res
    .status(200)
    .json(new ApiResponse(200, 'Task details fetched successfully', requestedTask));
});

//====================================================================================================================

/**
 * Update task
 * @route PUT /api/v1/tasks/:projectId/t/:taskId
 * @access Private (Admin/Project Admin only)
 * @description Updates task details, status, and assignments
 */
export const updateProjectTask = asyncHandler(async (req, res) => {
  let { projectId: targetProjectId, taskId: taskToUpdateId } = req.params;
  targetProjectId = String(targetProjectId || '').trim();
  taskToUpdateId = String(taskToUpdateId || '').trim();

  if (
    !mongoose.Types.ObjectId.isValid(targetProjectId) ||
    !mongoose.Types.ObjectId.isValid(taskToUpdateId)
  ) {
    throw new ApiError(400, 'Invalid projectId or taskId');
  }
  const authenticatedUserId = req.user._id;
  const {
    title: updatedTaskTitle,
    description: updatedTaskDescription,
    assignedTo: updatedTaskAssignedTo,
    status: updatedTaskStatus,
    attachments: updatedTaskAttachments,
  } = req.body;

  // Check if user is admin/project admin of the project
  const adminMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: targetProjectId,
    role: { $in: [UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN] },
  });
  if (!adminMembership) {
    throw new ApiError(403, 'Only Admins or Project Admins can update tasks');
  }

  // Find and update task
  const updatedTask = await Task.findOneAndUpdate(
    { _id: taskToUpdateId, project: targetProjectId },
    {
      title: updatedTaskTitle,
      description: updatedTaskDescription,
      assignedTo: updatedTaskAssignedTo,
      status: updatedTaskStatus,
      attachments: updatedTaskAttachments,
    },
    { new: true, runValidators: true },
  )
    .populate('assignedTo', 'username email fullName avatar')
    .populate('assignedBy', 'username email fullName avatar');

  if (!updatedTask) {
    console.debug(
      `Task update lookup failed - taskId=${taskToUpdateId} projectId=${targetProjectId}`,
    );
    throw new ApiError(
      404,
      `Task not found for id ${taskToUpdateId} in project ${targetProjectId}`,
    );
  }

  return res
    .status(200)
    .json(new ApiResponse(200, 'Project task updated successfully', updatedTask));
});

//====================================================================================================================

/**
 * Delete task
 * @route DELETE /api/v1/tasks/:projectId/t/:taskId
 * @access Private (Admin/Project Admin only)
 * @description Permanently deletes a task from the project
 */
export const deleteProjectTask = asyncHandler(async (req, res) => {
  let { projectId: targetProjectId, taskId: taskToDeleteId } = req.params;
  targetProjectId = String(targetProjectId || '').trim();
  taskToDeleteId = String(taskToDeleteId || '').trim();

  if (
    !mongoose.Types.ObjectId.isValid(targetProjectId) ||
    !mongoose.Types.ObjectId.isValid(taskToDeleteId)
  ) {
    throw new ApiError(400, 'Invalid projectId or taskId');
  }
  const authenticatedUserId = req.user._id;

  // Only Admin/Project Admin can delete tasks
  const adminMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: targetProjectId,
    role: { $in: [UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN] },
  });
  if (!adminMembership) {
    throw new ApiError(403, 'Only Admins or Project Admins can delete tasks');
  }

  // Find and delete the task
  const deletedTask = await Task.findOneAndDelete({
    _id: taskToDeleteId,
    project: targetProjectId,
  });

  if (!deletedTask) {
    console.debug(
      `Task delete lookup failed - taskId=${taskToDeleteId} projectId=${targetProjectId}`,
    );
    throw new ApiError(
      404,
      `Task not found for id ${taskToDeleteId} in project ${targetProjectId}`,
    );
  }

  return res.status(200).json(new ApiResponse(200, 'Project task deleted successfully', null));
});

//====================================================================================================================

/**
 * Create subtask
 * @route POST /api/v1/tasks/:projectId/t/:taskId/subtasks
 * @access Private (Admin/Project Admin only)
 * @description Creates a new subtask under an existing task
 */
export const createNewSubtask = asyncHandler(async (req, res) => {
  let { projectId: targetProjectId, taskId: parentTaskId } = req.params;
  targetProjectId = String(targetProjectId || '').trim();
  parentTaskId = String(parentTaskId || '').trim();

  if (
    !mongoose.Types.ObjectId.isValid(targetProjectId) ||
    !mongoose.Types.ObjectId.isValid(parentTaskId)
  ) {
    throw new ApiError(400, 'Invalid projectId or taskId');
  }
  const authenticatedUserId = req.user._id;
  const { title: subtaskTitle, isCompleted: subtaskIsCompleted } = req.body;

  // Only Admin/Project Admin can create subtasks
  const adminMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: targetProjectId,
    role: { $in: [UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN] },
  });
  if (!adminMembership) {
    throw new ApiError(403, 'Only Admins or Project Admins can create subtasks');
  }

  // Optionally: check that the task exists and belongs to the right project
  const parentTask = await Task.findOne({ _id: parentTaskId, project: targetProjectId });
  if (!parentTask) {
    throw new ApiError(404, 'Parent task not found for this project');
  }

  // Create the subtask
  const createdSubtask = await Subtask.create({
    title: subtaskTitle,
    task: parentTaskId,
    isCompleted: Boolean(subtaskIsCompleted),
    createdBy: authenticatedUserId,
  });

  return res.status(201).json(new ApiResponse(201, 'Subtask created successfully', createdSubtask));
});

//====================================================================================================================

/**
 * Update subtask
 * @route PUT /api/v1/tasks/:projectId/st/:subTaskId
 * @access Private (Members only)
 * @description Updates subtask title and completion status
 */
export const updateTaskSubtask = asyncHandler(async (req, res) => {
  let { projectId: targetProjectId, subTaskId: subtaskToUpdateId } = req.params;
  targetProjectId = String(targetProjectId || '').trim();
  subtaskToUpdateId = String(subtaskToUpdateId || '').trim();

  if (
    !mongoose.Types.ObjectId.isValid(targetProjectId) ||
    !mongoose.Types.ObjectId.isValid(subtaskToUpdateId)
  ) {
    throw new ApiError(400, 'Invalid projectId or subTaskId');
  }
  const authenticatedUserId = req.user._id;
  const { title: updatedSubtaskTitle, isCompleted: updatedSubtaskIsCompleted } = req.body;

  // Permission: any project member can update subtask completion/title as per PRD
  const userMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: targetProjectId,
  });
  if (!userMembership) {
    throw new ApiError(403, 'You are not a member of this project');
  }

  // Find the subtask and update
  const updatedSubtask = await Subtask.findOneAndUpdate(
    { _id: subtaskToUpdateId },
    { title: updatedSubtaskTitle, isCompleted: updatedSubtaskIsCompleted },
    { new: true, runValidators: true },
  );

  if (!updatedSubtask) {
    throw new ApiError(404, 'Subtask not found');
  }

  return res.status(200).json(new ApiResponse(200, 'Subtask updated successfully', updatedSubtask));
});

//====================================================================================================================

/**
 * Delete subtask
 * @route DELETE /api/v1/tasks/:projectId/st/:subTaskId
 * @access Private (Admin/Project Admin only)
 * @description Permanently deletes a subtask from its parent task
 */
export const deleteTaskSubtask = asyncHandler(async (req, res) => {
  let { projectId: targetProjectId, subTaskId: subtaskToDeleteId } = req.params;
  targetProjectId = String(targetProjectId || '').trim();
  subtaskToDeleteId = String(subtaskToDeleteId || '').trim();

  if (
    !mongoose.Types.ObjectId.isValid(targetProjectId) ||
    !mongoose.Types.ObjectId.isValid(subtaskToDeleteId)
  ) {
    throw new ApiError(400, 'Invalid projectId or subTaskId');
  }
  const authenticatedUserId = req.user._id;

  // Only Admin/Project Admin can delete subtasks
  const adminMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: targetProjectId,
    role: { $in: [UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN] },
  });
  if (!adminMembership) {
    throw new ApiError(403, 'Only Admins or Project Admins can delete subtasks');
  }

  // Optionally: confirm the subtask is linked to the project (via its task)
  const subtaskToDelete = await Subtask.findById(subtaskToDeleteId);
  if (!subtaskToDelete) {
    throw new ApiError(404, 'Subtask not found');
  }

  // Optionally: check if its parent task's project == projectId
  // if parent task reference is defined in Subtask:
  const subtaskParentTask = await Task.findById(subtaskToDelete.task);
  if (!subtaskParentTask || String(subtaskParentTask.project) !== String(targetProjectId)) {
    throw new ApiError(403, 'Subtask does not belong to this project');
  }

  await Subtask.findByIdAndDelete(subtaskToDeleteId);

  return res.status(200).json(new ApiResponse(200, 'Subtask deleted successfully', null));
});

//====================================================================================================================
