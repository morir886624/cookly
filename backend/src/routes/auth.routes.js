import { Router } from 'express';
import asyncHandler from '../middleware/asyncHandler.js';
import { login, register, refresh, verifyEmail, getMe } from '../controllers/auth.controller.js';
const router = Router();

router.post('/login', asyncHandler(login));
router.get('/me', asyncHandler(getMe));
router.post('/register', asyncHandler(register));
router.post('/refresh', asyncHandler(refresh));
router.get('/verify-email', asyncHandler(verifyEmail));

export default router;
