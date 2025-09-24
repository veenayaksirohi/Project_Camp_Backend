import jwt from 'jsonwebtoken';
import { asyncHandler } from '../utils/AsyncHandler.js';
import { User } from '../models/index.js';
import ApiError from '../utils/ApiError.js';

const authenticate = asyncHandler(async (req, res, next) => {
  // Get token from cookie OR header
  let token;

  // 1. Check cookies
  if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }
  // 2. Else check Authorization header (Bearer scheme)
  else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new ApiError(401, 'Not authorized, token missing');
  }

  try {
    // Verify token using the same secret used for generation
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    // Find user (make sure payload key matches what you signed!)
    const user = await User.findById(decoded._id).select('-password');
    if (!user) {
      throw new ApiError(401, 'Not authorized, user not found');
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    // Provide more specific error messages
    if (error.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Access token has expired, please login again');
    } else if (error.name === 'JsonWebTokenError') {
      throw new ApiError(401, 'Invalid access token');
    } else {
      throw new ApiError(401, 'Not authorized, token invalid', [error.message]);
    }
  }
});

export default authenticate;
