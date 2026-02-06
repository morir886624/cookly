import { Router } from 'express';
import {
  getFavorites,
  addFavorite,
  removeFavorite,
  updateUserRoleHandler,
  deleteAccount,
} from '../controllers/users.controller.js';
import { authenticate } from '../middleware/authenticate.js';

import asyncHandler from '../middleware/asyncHandler.js';
// import {authenticate, requireAdmin} from '../middleware/auth.js'

const router = Router();

/**
 * User routes
 * PATCH /api/users/:id/role - Update user role (admin only)
 */
router.get('/:id/favorites', authenticate, asyncHandler(getFavorites));
router.post('/:id/favorites', authenticate, asyncHandler(addFavorite));
router.delete('/:id/favorites/:recipeId', authenticate, asyncHandler(removeFavorite));
router.patch('/:id/role', authenticate, asyncHandler(updateUserRoleHandler));
router.delete('/:id', authenticate, asyncHandler(deleteAccount));

export default router;
