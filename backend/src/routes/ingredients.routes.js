import { Router } from 'express';
import {
  deleteIngredientHandler,
  getCategories,
  getIngredientById,
  getIngredients,
  getUnits,
  postIngredient,
  updateIngredientHandler,
} from '../controllers/ingredients.controller.js';
import { authenticate, requireAdmin } from '../middleware/authenticate.js';
import asyncHandler from '../middleware/asyncHandler.js';

const router = Router();

router.get('/', authenticate, asyncHandler(getIngredients));
router.get('/categories', asyncHandler(getCategories));
router.get('/units', asyncHandler(getUnits));
router.get('/:id', asyncHandler(getIngredientById));
router.post('/', authenticate, requireAdmin, asyncHandler(postIngredient));
router.patch('/:id', authenticate, requireAdmin, asyncHandler(updateIngredientHandler));
router.delete('/:id', authenticate, requireAdmin, asyncHandler(deleteIngredientHandler));

export default router;
