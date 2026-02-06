import { Router } from 'express';
import {
  getFavorites,
  addFavorite,
  removeFavorite,
  updateUserRoleHandler,
  deleteAccount,
  banUserHandler,
  unbanUserHandler,
} from '../controllers/users.controller.js';
import { authenticate, requireAdmin } from '../middleware/authenticate.js';

import asyncHandler from '../middleware/asyncHandler.js';
// import {authenticate, requireAdmin} from '../middleware/auth.js'

const router = Router();

/**
 * User routes
 * PATCH /api/users/:id/role - Update user role (admin only)
 */
router.get('/:id/favorites', authenticate, asyncHandler(getFavorites));
router.post('/:id/favorites', authenticate, asyncHandler(addFavorite));
router.patch('/:id/role', authenticate, requireAdmin, asyncHandler(updateUserRoleHandler));
router.patch('/:id/ban', authenticate, requireAdmin, asyncHandler(banUserHandler));
router.patch('/:id/unban', authenticate, requireAdmin, asyncHandler(unbanUserHandler));
router.delete('/:id/favorites/:recipeId', authenticate, asyncHandler(removeFavorite));
router.delete('/:id', authenticate, asyncHandler(deleteAccount));

export default router;
