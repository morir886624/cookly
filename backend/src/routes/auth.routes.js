import { Router } from 'express';
import asyncHandler from '../middleware/asyncHandler.js';
import validate from '../middleware/validate.js';
import { loginSchema, registerSchema } from '../schemas/auth.schema.js';
import {
  login,
  register,
  refresh,
  verifyEmail,
  getMe,
  logout,
} from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/authenticate.js';
const router = Router();

router.post('/login', validate(loginSchema), asyncHandler(login));
router.get('/me', authenticate, asyncHandler(getMe));
router.post('/register', validate(registerSchema), asyncHandler(register));
router.post('/refresh', asyncHandler(refresh));
router.get('/verify-email', asyncHandler(verifyEmail));
router.post('/logout', authenticate, asyncHandler(logout));

export default router;
