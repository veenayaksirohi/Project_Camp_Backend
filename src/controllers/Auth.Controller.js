/*
  Auth.Controller.js
  ------------------
  Controller for authentication-related endpoints: register, login, logout,
  password reset, email verification, token refresh and current user retrieval.

  Purpose: Keep request handlers focused and return ApiResponse/ApiError consistently.
  Author: project maintainer
  Modified: 2025-09-24
*/

// ====================================================================================================================
// AUTH CONTROLLER
// ====================================================================================================================

import { asyncHandler } from '../utils/AsyncHandler.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import { User } from '../models/index.js';
import {
  sendEmail,
  emailVerificationMailgenContent,
  forgotPasswordMailgenContent,
} from '../utils/Email.js';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';

// ====================================================================================================================

/**
 * Register a new user account
 * @route POST /api/v1/auth/register
 * @access Public
 * @description Creates a new user account with email verification
 */
export const registerUser = asyncHandler(async (req, res) => {
  const {
    username: userUsername,
    email: userEmail,
    fullName: userFullName,
    password: userPassword,
  } = req.body;

  // Basic validation
  if (!userUsername || !userEmail || !userPassword) {
    throw new ApiError(400, 'username, email and password are required');
  }

  // Check if user already exists by username or email
  const existingUser = await User.findOne({
    $or: [{ username: userUsername }, { email: userEmail }],
  });
  if (existingUser) {
    throw new ApiError(409, 'User already exists with this username or email');
  }
  const userAvatar = { localPath: req.file ? req.file.path : '' };

  // Create a new user (password will be hashed in pre('save'))
  const createdUser = await User.create({
    username: userUsername,
    email: userEmail,
    fullName: userFullName,
    password: userPassword,
    avatar: userAvatar,
  });

  // Generate temporary email verification token on the user instance
  // NOTE: model returns { unhashed, hashed, tokenExpiry }
  const {
    unhashed: unhashedToken,
    hashed: hashedToken,
    tokenExpiry,
  } = createdUser.generateTemporaryToken();
  createdUser.emailVerificationToken = hashedToken;
  createdUser.emailVerificationExpiry = tokenExpiry;

  // Save the user (with refresh token and verification fields)
  await createdUser.save({ validateBeforeSave: false });

  // Build verification URL (encode unhashed token for safety)
  const verificationUrl = `${req.protocol}://${req.get('host')}/api/v1/auth/verify-email/${encodeURIComponent(unhashedToken)}`;

  // Send verification email (fire-and-forget so response is fast)
  sendEmail({
    email: createdUser.email,
    subject: 'Please verify your email',
    mailgenContent: emailVerificationMailgenContent(createdUser.username, verificationUrl),
  }).catch((emailError) => {
    // Log the failure; if needed push to retry queue here
    console.error('Failed to send verification email:', emailError);
  });

  // Prepare public response (omit sensitive fields)
  const {
    username: responseUsername,
    email: responseEmail,
    fullName: responseFullName,
  } = createdUser;

  return res.status(201).json(
    new ApiResponse(201, 'User registered successfully — verification email sent', {
      username: responseUsername,
      email: responseEmail,
      fullName: responseFullName,
    }),
  );
});
// ====================================================================================================================

/**
 * Authenticate user login
 * @route POST /api/v1/auth/login
 * @access Public
 * @description Authenticates user credentials and returns JWT tokens
 */
export const loginUser = asyncHandler(async (req, res) => {
  const { username: userUsername, email: userEmail, password: userPassword } = req.body;

  // Basic validation: either username or email must be present + password
  if ((!userUsername && !userEmail) || !userPassword) {
    throw new ApiError(400, 'Either username or email, and password are required');
  }

  // Find user by username OR email
  const authenticatedUser = await User.findOne({
    $or: [
      { username: userUsername || null }, // if username undefined, null won't match
      { email: userEmail || null },
    ],
  });

  // If user not found -> invalid credentials
  if (!authenticatedUser) {
    throw new ApiError(401, 'Invalid credentials');
  }

  // Compare password (comparePassword is async)
  const isPasswordValid = await authenticatedUser.comparePassword(userPassword);
  if (!isPasswordValid) {
    // Generic error to avoid revealing whether the username/email exists
    throw new ApiError(401, 'Invalid credentials');
  }

  // Generate tokens and persist refresh token
  const generatedAccessToken = authenticatedUser.generateAccessToken();
  const generatedRefreshToken = authenticatedUser.generateRefreshToken();
  authenticatedUser.refreshToken = generatedRefreshToken;
  await authenticatedUser.save({ validateBeforeSave: false });

  // Prepare public response (omit sensitive fields)
  const {
    username: responseUsername,
    email: responseEmail,
    fullName: responseFullName,
    avatar: responseAvatar,
  } = authenticatedUser;

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // Only secure in production
    sameSite: 'strict', // for CSRF protection
  };

  return res
    .status(200)
    .cookie('accessToken', generatedAccessToken, cookieOptions)
    .cookie('refreshToken', generatedRefreshToken, cookieOptions)
    .json(
      new ApiResponse(200, 'User logged in successfully', {
        username: responseUsername,
        email: responseEmail,
        fullName: responseFullName,
        avatar: responseAvatar,
        accessToken: generatedAccessToken,
        refreshToken: generatedRefreshToken,
      }),
    );
});
//====================================================================================================================

/**
 * Logout current user
 * @route POST /api/v1/auth/logout
 * @access Private
 * @description Clears user session and invalidates refresh token
 */
export const logoutUser = asyncHandler(async (req, res) => {
  const authenticatedUserId = req.user._id;

  // Clear refresh token in DB
  await User.findByIdAndUpdate(authenticatedUserId, { refreshToken: null });

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // Only secure in production
    sameSite: 'strict',
  };

  return res
    .status(200)
    .clearCookie('accessToken', cookieOptions)
    .clearCookie('refreshToken', cookieOptions)
    .json(new ApiResponse(200, 'User logged out successfully', null));
});
//====================================================================================================================

/**
 * Get current authenticated user
 * @route GET /api/v1/auth/current-user
 * @access Private
 * @description Returns current user information from JWT token
 */
export const getCurrentUser = asyncHandler(async (req, res) => {
  const authenticatedUser = req.user;

  return res
    .status(200)
    .json(new ApiResponse(200, 'Current user fetched successfully', authenticatedUser));
});
//====================================================================================================================

/**
 * Verify user email address
 * @route GET /api/v1/auth/verify-email/:token
 * @access Public
 * @description Verifies user email using verification token
 */
export const verifyUserEmail = asyncHandler(async (req, res) => {
  const { token: emailVerificationToken } = req.params; // from /verify-email/:token

  if (!emailVerificationToken) {
    throw new ApiError(400, 'Verification token is missing');
  }

  // Hash the token
  const hashedVerificationToken = crypto
    .createHash('sha256')
    .update(emailVerificationToken)
    .digest('hex');

  // Find user with this token and not expired
  const userToVerify = await User.findOne({
    emailVerificationToken: hashedVerificationToken,
    emailVerificationExpiry: { $gt: Date.now() }, // expiry must be in future
  });

  if (!userToVerify) {
    throw new ApiError(400, 'Invalid or expired verification token');
  }

  // Mark user as verified
  userToVerify.isEmailVerified = true;
  userToVerify.emailVerificationToken = undefined;
  userToVerify.emailVerificationExpiry = undefined;

  await userToVerify.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, 'Email verified successfully', { isEmailVerified: true }));
});
//====================================================================================================================

/**
 * Resend email verification
 * @route POST /api/v1/auth/resend-verification
 * @access Private
 * @description Sends a new email verification token to user
 */
export const resendEmailVerification = asyncHandler(async (req, res) => {
  const { _id: authenticatedUserId } = req.user;

  // Find user by ID
  const authenticatedUser = await User.findById(authenticatedUserId);

  if (!authenticatedUser) {
    throw new ApiError(404, 'User not found');
  }

  if (authenticatedUser.isEmailVerified) {
    throw new ApiError(400, 'Email is already verified');
  }

  // Generate new verification token
  const {
    unhashed: unhashedToken,
    hashed: hashedToken,
    tokenExpiry,
  } = authenticatedUser.generateTemporaryToken();
  authenticatedUser.emailVerificationToken = hashedToken;
  authenticatedUser.emailVerificationExpiry = tokenExpiry;

  // Save the user with new token
  await authenticatedUser.save({ validateBeforeSave: false });

  // Build verification URL
  const emailVerificationUrl = `${req.protocol}://${req.get('host')}/api/v1/auth/verify-email/${encodeURIComponent(unhashedToken)}`;

  // Send verification email
  sendEmail({
    email: authenticatedUser.email,
    subject: 'Please verify your email',
    mailgenContent: emailVerificationMailgenContent(
      authenticatedUser.username,
      emailVerificationUrl,
    ),
  }).catch((emailError) => {
    console.error('Failed to send verification email:', emailError);
  });

  // Response (public data only)
  const {
    username: responseUsername,
    email: responseEmail,
    fullName: responseFullName,
  } = authenticatedUser;

  return res.status(200).json(
    new ApiResponse(200, 'Verification email resent successfully', {
      username: responseUsername,
      email: responseEmail,
      fullName: responseFullName,
      verifyUrl: emailVerificationUrl,
    }),
  );
});
//====================================================================================================================

/**
 * Refresh access token
 * @route POST /api/v1/auth/refresh-token
 * @access Public
 * @description Generates new access token using refresh token
 */
export const refreshUserAccessToken = asyncHandler(async (req, res) => {
  const providedRefreshToken = req.cookies.refreshToken || req.headers.authorization?.split(' ')[1];

  if (!providedRefreshToken) {
    throw new ApiError(401, 'Refresh token is missing');
  }

  let decodedRefreshToken;
  try {
    decodedRefreshToken = jwt.verify(providedRefreshToken, process.env.REFRESH_TOKEN_SECRET);
  } catch (verificationError) {
    console.error('refresh token verification error:', verificationError);
    throw new ApiError(403, 'Invalid or expired refresh token');
  }

  // Check if user exists
  const authenticatedUser = await User.findById(decodedRefreshToken._id);
  if (!authenticatedUser) {
    throw new ApiError(404, 'User not found');
  }

  // Ensure the provided refresh token matches the one stored in DB
  if (authenticatedUser.refreshToken !== providedRefreshToken) {
    throw new ApiError(403, 'Refresh token mismatch. Please login again.');
  }

  // Generate new tokens
  const generatedAccessToken = authenticatedUser.generateAccessToken();
  const generatedRefreshToken = authenticatedUser.generateRefreshToken();

  // Save the new refresh token (invalidate the old one)
  authenticatedUser.refreshToken = generatedRefreshToken;
  await authenticatedUser.save({ validateBeforeSave: false });

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  };

  return res
    .status(200)
    .cookie('accessToken', generatedAccessToken, cookieOptions)
    .cookie('refreshToken', generatedRefreshToken, cookieOptions)
    .json(
      new ApiResponse(200, 'Access token refreshed successfully', {
        accessToken: generatedAccessToken,
        refreshToken: generatedRefreshToken,
      }),
    );
});
//====================================================================================================================

/**
 * Change user password
 * @route POST /api/v1/auth/change-password
 * @access Private
 * @description Updates user password after validating current password
 */
export const changeUserPassword = asyncHandler(async (req, res) => {
  const authenticatedUserId = req.user._id;
  const { currentPassword: userCurrentPassword, newPassword: userNewPassword } = req.body;

  // Find user
  const authenticatedUser = await User.findById(authenticatedUserId);
  if (!authenticatedUser) {
    throw new ApiError(404, 'User not found');
  }

  // Check currentPassword
  const isCurrentPasswordValid = await authenticatedUser.comparePassword(userCurrentPassword);
  if (!isCurrentPasswordValid) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  // Check newPassword !== currentPassword
  if (userCurrentPassword === userNewPassword) {
    throw new ApiError(400, 'New password must be different from current password');
  }

  // Set new password
  authenticatedUser.password = userNewPassword;
  // Invalidate refresh token so other sessions must re-authenticate
  authenticatedUser.refreshToken = undefined;
  // Save, letting pre-save hash etc run
  await authenticatedUser.save();

  return res.status(200).json(new ApiResponse(200, 'Password changed successfully', null));
});
//====================================================================================================================

/**
 * Initiate password reset
 * @route POST /api/v1/auth/forgot-password
 * @access Public
 * @description Sends password reset email with reset token
 */
export const initiateForgotPassword = asyncHandler(async (req, res) => {
  const { email: requestedUserEmail } = req.body;

  // Validate email format earlier via schema

  const targetUser = await User.findOne({ email: requestedUserEmail });

  // Always respond with generic message to avoid revealing whether user exists
  const genericResponseMessage =
    'If an account with that email exists, a password reset link has been sent';

  if (!targetUser) {
    // You might still want to fake waiting time to match user existence path
    return res.status(200).json(new ApiResponse(200, genericResponseMessage, null));
  }

  // Generate reset token
  const {
    unhashed: unhashedToken,
    hashed: hashedToken,
    tokenExpiry,
  } = targetUser.generateTemporaryToken();
  targetUser.forgotPasswordToken = hashedToken;
  targetUser.forgotPasswordExpiry = tokenExpiry;
  await targetUser.save({ validateBeforeSave: false });

  // Build reset URL (point to reset endpoint, not verify-email)
  const applicationBaseUrl = process.env.APP_BASE_URL || `${req.protocol}://${req.get('host')}`;
  const passwordResetUrl = `${applicationBaseUrl}/api/v1/auth/reset-password/${encodeURIComponent(unhashedToken)}`;

  // Send email
  sendEmail({
    email: targetUser.email,
    subject: 'Password Reset Request',
    mailgenContent: forgotPasswordMailgenContent(targetUser.username, passwordResetUrl),
  }).catch((emailError) => {
    console.error('Failed to send password reset email:', emailError);
    // you might still respond success to avoid leaking email existence
  });

  return res.status(200).json(new ApiResponse(200, genericResponseMessage, null));
});
//====================================================================================================================

/**
 * Reset user password
 * @route POST /api/v1/auth/reset-password/:token
 * @access Public
 * @description Resets user password using reset token
 */
export const resetUserPassword = asyncHandler(async (req, res) => {
  const { token: passwordResetToken } = req.params;
  const { newPassword: userNewPassword, confirmPassword: userConfirmPassword } = req.body;

  // Ensure newPassword and confirmPassword match
  if (userNewPassword !== userConfirmPassword) {
    throw new ApiError(400, 'New password and confirm password do not match');
  }

  if (!passwordResetToken) {
    throw new ApiError(400, 'Reset token is missing');
  }

  // Password validation is handled by middleware

  const hashedResetToken = crypto.createHash('sha256').update(passwordResetToken).digest('hex');

  const userToReset = await User.findOne({
    forgotPasswordToken: hashedResetToken,
    forgotPasswordExpiry: { $gt: Date.now() },
  });

  if (!userToReset) {
    throw new ApiError(400, 'Invalid or expired password reset token');
  }

  // Optional: ensure new password is different from old password
  const isSameAsCurrentPassword = await userToReset.comparePassword(userNewPassword);
  if (isSameAsCurrentPassword) {
    throw new ApiError(400, 'New password must be different from old password');
  }

  userToReset.password = userNewPassword;
  userToReset.forgotPasswordToken = undefined;
  userToReset.forgotPasswordExpiry = undefined;

  // Invalidate refresh token after password reset so existing sessions are invalidated
  userToReset.refreshToken = undefined;

  // Optionally: invalidate other sessions / refresh tokens

  await userToReset.save();

  return res.status(200).json(new ApiResponse(200, 'Password has been reset successfully', null));
});
