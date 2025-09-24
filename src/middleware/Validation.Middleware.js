import ApiError from '../utils/ApiError.js';

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    // Format validation errors for better readability
    const formattedErrors =
      result.error?.issues?.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      })) || [];

    const apiError = new ApiError(400, 'Validation failed', formattedErrors);
    return res.status(400).json({
      statusCode: apiError.statusCode,
      data: apiError.data,
      success: apiError.success,
      message: apiError.message,
      errors: apiError.errors,
    });
  }
  next();
};

// Enhanced validation middleware that can validate params, body, and query
export const validateRequest = (schema) => (req, res, next) => {
  const requestData = {
    ...(schema.shape.params && { params: req.params }),
    ...(schema.shape.body && { body: req.body }),
    ...(schema.shape.query && { query: req.query }),
  };

  const result = schema.safeParse(requestData);
  if (!result.success) {
    // Format validation errors for better readability
    const formattedErrors =
      result.error?.issues?.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      })) || [];

    const apiError = new ApiError(400, 'Validation failed', formattedErrors);
    return res.status(400).json({
      statusCode: apiError.statusCode,
      data: apiError.data,
      success: apiError.success,
      message: apiError.message,
      errors: apiError.errors,
    });
  }
  next();
};
