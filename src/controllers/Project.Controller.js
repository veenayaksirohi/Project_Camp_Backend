/*
  Project.Controller.js
  ---------------------
  Controller for project-related operations: CRUD for projects and
  project member management (list/add/update/remove).

  Purpose: Keep request handlers focused and return ApiResponse/ApiError consistently.
  Author: project maintainer
  Modified: 2025-09-24
*/

// ====================================================================================================================
// PROJECT CONTROLLER
// ====================================================================================================================

import { asyncHandler } from '../utils/AsyncHandler.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import { ProjectMember, Project, Task, ProjectNote } from '../models/index.js';
import { UserRolesEnum } from '../utils/constants.js';

//====================================================================================================================

/**
 * Get all user projects
 * @route GET /api/v1/projects
 * @access Private
 * @description Retrieves all projects where user is a member with member count
 */
export const getUserProjects = asyncHandler(async (req, res) => {
  const authenticatedUserId = req.user._id;

  // Find all project memberships for user
  const userMemberships = await ProjectMember.find({ user: authenticatedUserId }).select('project');
  const userProjectIds = userMemberships.map((membership) => membership.project);

  // Fetch all projects user is part of
  const userProjects = await Project.find({ _id: { $in: userProjectIds } }).populate(
    'createdBy',
    'username email fullName',
  );

  // Build new array with memberCount field per project
  const projectsWithMemberCount = await Promise.all(
    userProjects.map(async (project) => {
      const projectMemberCount = await ProjectMember.countDocuments({ project: project._id });
      // .toObject() lets us attach new properties
      const projectWithCount = project.toObject();
      projectWithCount.memberCount = projectMemberCount;
      return projectWithCount;
    }),
  );

  return res
    .status(200)
    .json(new ApiResponse(200, 'User projects fetched successfully', projectsWithMemberCount));
});

//====================================================================================================================

/**
 * Create a new project
 * @route POST /api/v1/projects
 * @access Private
 * @description Creates a new project and adds creator as admin
 */
export const createNewProject = asyncHandler(async (req, res) => {
  const { name: projectName, description: projectDescription } = req.body;
  const authenticatedUserId = req.user._id;

  // Check if project with same name already exists
  const existingProject = await Project.findOne({ name: projectName });
  if (existingProject) {
    throw new ApiError(409, 'Project with this name already exists');
  }

  // Create the project
  const createdProject = await Project.create({
    name: projectName,
    description: projectDescription,
    createdBy: authenticatedUserId,
  });

  // Automatically add creator as ADMIN in ProjectMember collection
  await ProjectMember.create({
    user: authenticatedUserId,
    project: createdProject._id,
    role: UserRolesEnum.ADMIN,
  });

  // Populate creator details for response
  const populatedCreatedProject = await Project.findById(createdProject._id).populate(
    'createdBy',
    'username email fullName',
  );

  return res
    .status(201)
    .json(new ApiResponse(201, 'Project created successfully', populatedCreatedProject));
});

//====================================================================================================================

/**
 * Get project by ID
 * @route GET /api/v1/projects/:projectId
 * @access Private (Members only)
 * @description Retrieves specific project details for authorized members
 */
export const getProjectDetails = asyncHandler(async (req, res) => {
  const { projectId: requestedProjectId } = req.params;
  const authenticatedUserId = req.user._id;

  const requestedProject = await Project.findById(requestedProjectId).populate(
    'createdBy',
    'username email fullName',
  );
  if (!requestedProject) {
    throw new ApiError(404, 'Project not found');
  }
  // Corrected membership check
  const userMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: requestedProjectId,
  });
  if (!userMembership) {
    throw new ApiError(403, 'You are not a member of this project');
  }

  return res
    .status(200)
    .json(new ApiResponse(200, 'Project details fetched successfully', requestedProject));
});

//====================================================================================================================

/**
 * Update project details
 * @route PUT /api/v1/projects/:projectId
 * @access Private (Admin only)
 * @description Updates project name and description (Admin only)
 */
export const updateProjectDetails = asyncHandler(async (req, res) => {
  const { projectId: targetProjectId } = req.params;
  const authenticatedUserId = req.user._id;
  const { name: updatedProjectName, description: updatedProjectDescription } = req.body;

  // Only admin can update
  const adminMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: targetProjectId,
    role: UserRolesEnum.ADMIN,
  });
  if (!adminMembership) {
    throw new ApiError(403, 'You are not authorized to update this project');
  }

  // Check if another project with the same name exists
  if (updatedProjectName) {
    const duplicateProject = await Project.findOne({
      name: updatedProjectName,
      _id: { $ne: targetProjectId },
    });
    if (duplicateProject) {
      throw new ApiError(409, 'Project with this name already exists');
    }
  }

  const updatedProject = await Project.findByIdAndUpdate(
    targetProjectId,
    { name: updatedProjectName, description: updatedProjectDescription },
    { new: true, runValidators: true },
  ).populate('createdBy', 'username email fullName');

  if (!updatedProject) {
    throw new ApiError(404, 'Project not found');
  }

  return res.status(200).json(new ApiResponse(200, 'Project updated successfully', updatedProject));
});

//====================================================================================================================

/**
 * Delete project
 * @route DELETE /api/v1/projects/:projectId
 * @access Private (Admin only)
 * @description Permanently deletes project and all associated data
 */
export const deleteProject = asyncHandler(async (req, res) => {
  const { projectId: targetProjectId } = req.params;
  const authenticatedUserId = req.user._id;

  // Admin authorization check
  const adminMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: targetProjectId,
    role: UserRolesEnum.ADMIN,
  });
  if (!adminMembership) {
    throw new ApiError(403, 'You are not authorized to delete this project');
  }

  // First, try to delete the project
  const deletedProject = await Project.findByIdAndDelete(targetProjectId);
  if (!deletedProject) {
    throw new ApiError(404, 'Project not found');
  }

  // Remove all project memberships for this project
  await ProjectMember.deleteMany({ project: targetProjectId });

  // Optionally, also delete project-related notes, tasks, etc.
  await Task.deleteMany({ project: targetProjectId });
  await ProjectNote.deleteMany({ project: targetProjectId });

  return res.status(200).json(new ApiResponse(200, 'Project deleted successfully', null));
});

//====================================================================================================================

/**
 * List project members
 * @route GET /api/v1/projects/:projectId/members
 * @access Private (Members only)
 * @description Retrieves all members of a specific project
 */
export const getProjectMembers = asyncHandler(async (req, res) => {
  const { projectId: targetProjectId } = req.params;
  const authenticatedUserId = req.user._id;

  // Ensure user is a member
  const userMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: targetProjectId,
  });
  if (!userMembership) {
    throw new ApiError(403, 'You are not a member of this project');
  }

  // Get all project members and populate user info
  const projectMembers = await ProjectMember.find({ project: targetProjectId })
    .populate('user', 'username email fullName avatar')
    .select('role user');

  return res
    .status(200)
    .json(new ApiResponse(200, 'Project members fetched successfully', projectMembers));
});

//====================================================================================================================

/**
 * Add project member
 * @route POST /api/v1/projects/:projectId/members
 * @access Private (Admin/Project Admin only)
 * @description Adds a new member to the project with specified role
 */
export const addNewProjectMember = asyncHandler(async (req, res) => {
  const { projectId: targetProjectId } = req.params;
  const { userId: newMemberUserId, role: newMemberRole } = req.body; // userId to add, role to assign
  const authenticatedUserId = req.user._id; // currently authenticated user

  // Only admins or project_admins can add members
  const requesterMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: targetProjectId,
    role: { $in: [UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN] },
  });
  if (!requesterMembership) {
    throw new ApiError(403, 'You are not authorized to add project members');
  }

  // Check if user is already a member
  const existingMembership = await ProjectMember.findOne({
    user: newMemberUserId,
    project: targetProjectId,
  });
  if (existingMembership) {
    throw new ApiError(409, 'User is already a member of this project');
  }

  // Create new ProjectMember record
  const createdProjectMember = await ProjectMember.create({
    user: newMemberUserId,
    project: targetProjectId,
    role: newMemberRole,
  });

  // Optionally populate user for response
  const populatedCreatedMember = await ProjectMember.findById(createdProjectMember._id)
    .populate('user', 'username email fullName avatar')
    .select('role user');

  return res
    .status(201)
    .json(new ApiResponse(201, 'Project member added successfully', populatedCreatedMember));
});

//====================================================================================================================

/**
 * Update member role
 * @route PUT /api/v1/projects/:projectId/members/:userId
 * @access Private (Admin only)
 * @description Updates the role of an existing project member
 */
export const updateProjectMemberRole = asyncHandler(async (req, res) => {
  const { projectId: targetProjectId, userId: targetMemberUserId } = req.params;
  const authenticatedUserId = req.user._id;
  const { role: updatedMemberRole } = req.body;

  // Only ADMIN can update member roles
  const adminMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: targetProjectId,
    role: UserRolesEnum.ADMIN,
  });
  if (!adminMembership) {
    throw new ApiError(403, 'You are not authorized to update member roles');
  }

  // Don't let admin demote themselves (optional)
  if (targetMemberUserId == authenticatedUserId.toString()) {
    throw new ApiError(400, 'Admin cannot change their own role');
  }

  // Check if the member exists
  const memberToUpdate = await ProjectMember.findOne({
    user: targetMemberUserId,
    project: targetProjectId,
  });
  if (!memberToUpdate) {
    throw new ApiError(404, 'Member not found in this project');
  }

  // Update the role
  memberToUpdate.role = updatedMemberRole;
  await memberToUpdate.save();

  // Populate user info for a better response
  const populatedUpdatedMember = await ProjectMember.findById(memberToUpdate._id)
    .populate('user', 'username email fullName avatar')
    .select('role user');

  return res
    .status(200)
    .json(new ApiResponse(200, 'Member role updated successfully', populatedUpdatedMember));
});

//====================================================================================================================

/**
 * Remove project member
 * @route DELETE /api/v1/projects/:projectId/members/:userId
 * @access Private (Admin only)
 * @description Removes a member from the project
 */
export const removeProjectMember = asyncHandler(async (req, res) => {
  const { projectId: targetProjectId, userId: memberToRemoveId } = req.params;
  const authenticatedUserId = req.user._id;

  // Only ADMIN can remove members
  const adminMembership = await ProjectMember.findOne({
    user: authenticatedUserId,
    project: targetProjectId,
    role: UserRolesEnum.ADMIN,
  });

  if (!adminMembership) {
    throw new ApiError(403, 'You are not authorized to remove project members');
  }

  // Prevent admin from removing themselves (optional but good)
  if (memberToRemoveId == authenticatedUserId.toString()) {
    throw new ApiError(400, 'Admin cannot remove themselves from the project');
  }

  // Check if member exists (optional, for clearer error)
  const memberToRemove = await ProjectMember.findOne({
    user: memberToRemoveId,
    project: targetProjectId,
  });
  if (!memberToRemove) {
    throw new ApiError(404, 'Member not found in this project');
  }

  // Remove the member
  await ProjectMember.deleteOne({ user: memberToRemoveId, project: targetProjectId });

  return res.status(200).json(new ApiResponse(200, 'Project member removed successfully', null));
});
