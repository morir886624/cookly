import { Router } from 'express';
import { 
  getFavorites, 
  addFavorite, 
  removeFavorite,
  updateUserRoleHandler 
} from '../controllers/users.controller.js';

import asyncHandler from '../middleware/asyncHandler.js';
// import {authenticate, requireAdmin} from '../middleware/auth.js'
import {
} from "../controllers/users.controller.js";


const router = Router();

/**
 * User routes
 * PATCH /api/users/:id/role - Update user role (admin only)
 */
// TODO: Uncomment when JWT implemented
// router.patch('/:id/role', authenticate, requireAdmin, updateUserRoleHandler);
// /users/:id/favorites
router.get( "/:id/favorites", asyncHandler(getFavorites) );
router.post( "/:id/favorites", asyncHandler(addFavorite) );
router.delete( "/:id/favorites/:recipeId", asyncHandler(removeFavorite) );
router.patch('/:id/role', asyncHandler(updateUserRoleHandler));
router.get('/:id/favorites', asyncHandler(updateUserRoleHandler));



export default router;

