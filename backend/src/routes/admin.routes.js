import { Router } from 'express';
import { getAllUsers } from '../controllers/users.controller.js';
import asyncHandler from '../middleware/asyncHandler.js';
// import {authenticate, requireAdmin} from '../middleware/auth.js'

const router = Router();

/**
 * Admin routes for user management
 * GET /api/admin/users - List all users (admin only)
 */
// TODO: Uncomment when JWT auth is implemented
// router.get('/users', authenticate, requireAdmin, getAllUsers);
router.get('/users', asyncHandler(getAllUsers));

export default router;
