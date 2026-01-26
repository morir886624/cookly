import { Router } from 'express';
import { getRecipeById, getValidatedRecipes } from '../controllers/recipes.controller.js';
import asyncHandler from '../middleware/asyncHandler.js';
const router = Router();

router.get('/', asyncHandler(getValidatedRecipes));
router.get('/:id', asyncHandler(getRecipeById));

export default router;
