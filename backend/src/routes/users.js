import { Router } from 'express';
import { updateUserRoleHandler } from '../controllers/users.controller';
// import {authenticate, requireAdmin} from '../middleware/auth.js'

const router = Router();

/**
 * User routes
 * PATCH /api/users/:id/role - Update user role (admin only)
 */
// TODO: Uncomment when JWT implemented
// router.patch('/:id/role', authenticate, requireAdmin, updateUserRoleHandler);
router.patch('/:id/role', updateUserRoleHandler);

export default router;
