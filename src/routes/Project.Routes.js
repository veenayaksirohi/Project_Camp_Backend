// routes/project.routes.js

import { Router } from 'express';
import {
  createNewProject as createProject,
  getUserProjects as getProjects,
  getProjectDetails as getProjectById,
  updateProjectDetails as updateProject,
  deleteProject as deleteProject,
  getProjectMembers as listProjectMembers,
  addNewProjectMember as addProjectMember,
  updateProjectMemberRole as updateProjectMemberRole,
  removeProjectMember as deleteProjectMember,
} from '../controllers/Project.Controller.js';

import authenticate from '../middleware/Auth.Middleware.js';
import { validate, validateRequest } from '../middleware/Validation.Middleware.js';

import { createProjectSchema, updateProjectSchema } from '../Validator/project.Validate.js';

import {
  addProjectMemberSchema,
  updateProjectMemberRoleSchema,
} from '../Validator/projectMembers.Validate.js';

const router = Router();

/* Project CRUD Operations */

/**
 * @openapi
 * /api/v1/projects:
 *   post:
 *     tags:
 *       - Projects
 *     summary: Create a new project
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Project created successfully
 */
// Create a new project
router.post('/', authenticate, validate(createProjectSchema), createProject);

/**
 * @openapi
 * /api/v1/projects:
 *   get:
 *     tags:
 *       - Projects
 *     summary: List projects the authenticated user is a member of
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Projects fetched successfully
 */
// List all user projects
router.get('/', authenticate, getProjects);

/**
 * @openapi
 * /api/v1/projects/{projectId}:
 *   get:
 *     tags:
 *       - Projects
 *     summary: Get project details
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Project details fetched successfully
 */
// Get details of a specific project by projectId
router.get('/:projectId', authenticate, getProjectById);

/**
 * @openapi
 * /api/v1/projects/{projectId}:
 *   put:
 *     tags:
 *       - Projects
 *     summary: Update a project (admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Project updated successfully
 */
// Update a project by projectId (Admin only)
router.put('/:projectId', authenticate, validate(updateProjectSchema), updateProject);

/**
 * @openapi
 * /api/v1/projects/{projectId}:
 *   delete:
 *     tags:
 *       - Projects
 *     summary: Delete a project (admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Project deleted successfully
 */
// Delete a project by projectId (Admin only)
router.delete('/:projectId', authenticate, deleteProject);

/* Project Member Management */

/**
 * @openapi
 * /api/v1/projects/{projectId}/members:
 *   get:
 *     tags:
 *       - Projects
 *     summary: List members of a project
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Project members fetched successfully
 */
// List project members (must be a project member)
router.get('/:projectId/members', authenticate, listProjectMembers);

/**
 * @openapi
 * /api/v1/projects/{projectId}/members:
 *   post:
 *     tags:
 *       - Projects
 *     summary: Add a member to a project (Admin/Project Admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *               role:
 *                 type: string
 *     responses:
 *       201:
 *         description: Project member added successfully
 */
// Add a member to a project (Admin/Project Admin only)
router.post(
  '/:projectId/members',
  authenticate,
  validateRequest(addProjectMemberSchema),
  addProjectMember,
);

/**
 * @openapi
 * /api/v1/projects/{projectId}/members/{userId}:
 *   put:
 *     tags:
 *       - Projects
 *     summary: Update a member's role (Admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               role:
 *                 type: string
 *     responses:
 *       200:
 *         description: Member role updated successfully
 */
// Update a member's role in a project (Admin only)
router.put(
  '/:projectId/members/:userId',
  authenticate,
  validateRequest(updateProjectMemberRoleSchema),
  updateProjectMemberRole,
);

/**
 * @openapi
 * /api/v1/projects/{projectId}/members/{userId}:
 *   delete:
 *     tags:
 *       - Projects
 *     summary: Remove a member from a project (Admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Project member removed successfully
 */
// Remove a member from a project (Admin only)
router.delete('/:projectId/members/:userId', authenticate, deleteProjectMember);

export default router;
