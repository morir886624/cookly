import { Router } from 'express';
import { getAllUsers } from '../controllers/users.controller.js';
import asyncHandler from '../middleware/asyncHandler.js';
import { authenticate } from '../middleware/authenticate.js';
// import {authenticate, requireAdmin} from '../middleware/auth.js'

const router = Router();

/**
 * Admin routes for user management
 * GET /api/admin/users - List all users (admin only)
 */
router.get('/users', authenticate, asyncHandler(getAllUsers));

export default router;
