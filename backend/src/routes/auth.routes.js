import { Router } from 'express';
import asyncHandler from '../middleware/asyncHandler.js';
import validate from '../middleware/validate.js';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../schemas/auth.schema.js';
import rateLimit from 'express-rate-limit';

import {
  login,
  register,
  refresh,
  verifyEmail,
  getMe,
  logout,
  forgotPasswordHandler,
  resetPasswordHandler,
} from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/authenticate.js';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { message: 'Trop de tentatives, réessayez dans 15 minutes' } },
});

const router = Router();

router.post('/login', authLimiter, validate(loginSchema), asyncHandler(login));
router.get('/me', authenticate, asyncHandler(getMe));
router.post('/register', authLimiter, validate(registerSchema), asyncHandler(register));
router.post('/refresh', authLimiter, asyncHandler(refresh));
router.get('/verify-email', asyncHandler(verifyEmail));
router.post('/logout', authenticate, asyncHandler(logout));
router.post(
  '/forgot-password',
  authLimiter,
  validate(forgotPasswordSchema),
  asyncHandler(forgotPasswordHandler)
);
router.post(
  '/reset-password',
  authLimiter,
  validate(resetPasswordSchema),
  asyncHandler(resetPasswordHandler)
);
export default router;
