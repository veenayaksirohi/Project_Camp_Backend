import { getSystemHealthCheck as healthCheck } from '../controllers/Health.Controller.js';
import { Router } from 'express';

const router = Router();

/**
 * @openapi
 * /api/v1/healthcheck:
 *   get:
 *     tags:
 *       - System
 *     summary: Check system health status
 *     description: Returns the current health status of the API server
 *     responses:
 *       200:
 *         description: Server is running successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: "Server is running"
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Success"
 */
router.get('/healthcheck', healthCheck);

export default router;
