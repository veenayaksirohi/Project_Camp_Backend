import ApiResponse from '../utils/ApiResponse.js';
export const healthCheck = (req, res) => {
  try {
    return res.status(200).json(new ApiResponse(200, 'API is healthy'));
  } catch (error) {}
};
