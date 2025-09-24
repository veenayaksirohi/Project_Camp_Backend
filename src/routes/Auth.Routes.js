import { Router } from 'express';
import {
  registerUser,
  loginUser,
  logoutUser,
  verifyUserEmail as verifyEmail,
  getCurrentUser as currentUser,
  resendEmailVerification as resendVerificationEmail,
  refreshUserAccessToken as refreshAccessToken,
  changeUserPassword,
  initiateForgotPassword as forgotPassword,
  resetUserPassword as resetPassword,
} from '../controllers/Auth.Controller.js';
import { validate } from '../middleware/Validation.Middleware.js';
import { userRegistrationSchema } from '../Validator/Register.Validate.js';
import { loginSchema } from '../Validator/Login.Validate.js';
import { changePasswordSchema } from '../Validator/changePassword.Validate.js';
import { forgotPasswordSchema } from '../Validator/forgotPassword.Validate.js';
import { resetPasswordSchema } from '../Validator/resetPassword.Validate.js';
import authenticate from '../middleware/Auth.Middleware.js';
import { handleAvatarUpload } from '../middleware/file.middleware.js';

// Auth Routes
const router = Router();

/**
 * @openapi
 * /api/v1/auth/register:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Register a new user
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               fullName:
 *                 type: string
 *               avatar:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: User registered successfully — verification email sent
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         username:
 *                           type: string
 *                         email:
 *                           type: string
 *                         fullName:
 *                           type: string
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *       409:
 *         description: User already exists
 */
router.post('/register', handleAvatarUpload, validate(userRegistrationSchema), registerUser);

/**
 * @openapi
 * /api/v1/auth/login:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Login user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *             required:
 *               - password
 *     responses:
 *       200:
 *         description: User logged in successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         username:
 *                           type: string
 *                         email:
 *                           type: string
 *                         fullName:
 *                           type: string
 *                         avatar:
 *                           type: object
 *                         accessToken:
 *                           type: string
 *                         refreshToken:
 *                           type: string
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 */
router.post('/login', validate(loginSchema), loginUser);

/**
 * @openapi
 * /api/v1/auth/logout:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Logout user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User logged out successfully
 */
router.post('/logout', authenticate, logoutUser);

/**
 * @openapi
 * /api/v1/auth/current-user:
 *   get:
 *     tags:
 *       - Auth
 *     summary: Get current authenticated user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user fetched successfully
 */
router.get('/current-user', authenticate, currentUser);

/**
 * @openapi
 * /api/v1/auth/verify-email/{token}:
 *   get:
 *     tags:
 *       - Auth
 *     summary: Verify a user's email with token
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Email verified successfully
 */
router.get('/verify-email/:token', verifyEmail);

/**
 * @openapi
 * /api/v1/auth/resend-email-verification:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Resend verification email to authenticated user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Verification email resent successfully
 */
router.post('/resend-email-verification', authenticate, resendVerificationEmail);

/**
 * @openapi
 * /api/v1/auth/refresh-token:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Refresh access token using refresh token
 *     responses:
 *       200:
 *         description: Access token refreshed successfully
 */
router.post('/refresh-token', refreshAccessToken);

/**
 * @openapi
 * /api/v1/auth/change-password:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Change user password
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - currentPassword
 *               - newPassword
 *               - confirmPassword
 *             properties:
 *               currentPassword:
 *                 type: string
 *                 example: StrongPass!1
 *               newPassword:
 *                 type: string
 *                 example: NewStrong!2
 *               confirmPassword:
 *                 type: string
 *                 example: NewStrong!2
 *     responses:
 *       200:
 *         description: Password changed successfully
 */
router.post('/change-password', authenticate, validate(changePasswordSchema), changeUserPassword);

/**
 * @openapi
 * /api/v1/auth/forgot-password:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Request password reset
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *     responses:
 *       200:
 *         description: If an account with that email exists, a password reset link has been sent
 */
router.post('/forgot-password', validate(forgotPasswordSchema), forgotPassword);

/**
 * @openapi
 * /api/v1/auth/reset-password/{token}:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Reset password with token
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Password reset token from email
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - newPassword
 *               - confirmPassword
 *             properties:
 *               newPassword:
 *                 type: string
 *                 minLength: 8
 *                 example: NewStrong!123
 *               confirmPassword:
 *                 type: string
 *                 example: NewStrong!123
 *     responses:
 *       200:
 *         description: Password has been reset successfully
 *       400:
 *         description: Invalid or expired password reset token
 */
router.post('/reset-password/:token', validate(resetPasswordSchema), resetPassword);
export default router;
