/*
  Task.Routes.js
  --------------
  Routes for task and subtask endpoints. Paths follow the pattern used in
  Task.Controller (project-scoped):
    - GET  /:projectId
    - POST /:projectId
    - GET  /:projectId/t/:taskId
    - PUT  /:projectId/t/:taskId
    - DELETE /:projectId/t/:taskId
    - POST /:projectId/t/:taskId/subtasks
    - PUT  /:projectId/st/:subTaskId
    - DELETE /:projectId/st/:subTaskId

  All routes are secured via `authenticate` middleware where appropriate.
*/

import { Router } from 'express';
import {
  getProjectTasks as listProjectTasks,
  createNewProjectTask as createProjectTask,
  getProjectTaskDetails as getTaskDetails,
  updateProjectTask as updateTask,
  deleteProjectTask as deleteTask,
  createNewSubtask as createSubtask,
  updateTaskSubtask as updateSubtask,
  deleteTaskSubtask as deleteSubtask,
} from '../controllers/Task.Controller.js';

import authenticate from '../middleware/Auth.Middleware.js';
import { validate } from '../middleware/Validation.Middleware.js';

import { createSubtaskSchema, updateSubtaskSchema } from '../Validator/subtask.Validate.js';
import { createTaskSchema, updateTaskSchema } from '../Validator/task.Validate.js';

const router = Router();

// List project tasks
router.get('/:projectId', authenticate, listProjectTasks);

// Create a task in a project (Admin/Project Admin)
router.post('/:projectId', authenticate, validate(createTaskSchema), createProjectTask);

// Get a specific task details
router.get('/:projectId/t/:taskId', authenticate, getTaskDetails);

// Update a task
router.put('/:projectId/t/:taskId', authenticate, validate(updateTaskSchema), updateTask);

// Delete a task
router.delete('/:projectId/t/:taskId', authenticate, deleteTask);

// Subtask routes
router.post(
  '/:projectId/t/:taskId/subtasks',
  authenticate,
  validate(createSubtaskSchema),
  createSubtask,
);
router.put('/:projectId/st/:subTaskId', authenticate, validate(updateSubtaskSchema), updateSubtask);
router.delete('/:projectId/st/:subTaskId', authenticate, deleteSubtask);

export default router;
