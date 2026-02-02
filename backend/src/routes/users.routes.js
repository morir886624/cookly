import { Router } from 'express';
import {
  getFavorites,
  addFavorite,
  removeFavorite,
  updateUserRoleHandler,
} from '../controllers/users.controller.js';

import asyncHandler from '../middleware/asyncHandler.js';
// import {authenticate, requireAdmin} from '../middleware/auth.js'

const router = Router();

/**
 * User routes
 * PATCH /api/users/:id/role - Update user role (admin only)
 */
// TODO: Uncomment when JWT implemented
// router.patch('/:id/role', authenticate, requireAdmin, updateUserRoleHandler);
// /users/:id/favorites
router.get('/:id/favorites', asyncHandler(getFavorites));
// TODO: needs auth middleware
router.post('/:id/favorites', asyncHandler(addFavorite));
// TODO: needs auth middleware
router.delete('/:id/favorites/:recipeId', asyncHandler(removeFavorite));
// TODO: needs auth middleware
router.patch('/:id/role', asyncHandler(updateUserRoleHandler));

export default router;
