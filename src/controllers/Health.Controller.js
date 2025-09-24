/*
  Health.Controller.js
  --------------------
  Simple system health check endpoint.

  Purpose: Provide a lightweight health/status endpoint for monitoring.
  Author: project maintainer
  Modified: 2025-09-24
*/

// ====================================================================================================================
// HEALTH CONTROLLER
// ====================================================================================================================

import ApiResponse from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/AsyncHandler.js';

/**
 * System health check
 * @route GET /api/v1/healthcheck
 * @access Public
 * @description Returns system health status for monitoring
 */
export const getSystemHealthCheck = asyncHandler(async (req, res) => {
  const systemHealthStatus = {
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    status: 'healthy',
  };

  return res
    .status(200)
    .json(new ApiResponse(200, 'System health check successful', systemHealthStatus));
});
