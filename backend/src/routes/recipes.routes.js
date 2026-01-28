import { Router } from 'express';
import {
  getRecipeById,
  getPublishedRecipes,
  getAllRecipes,
} from '../controllers/recipes.controller.js';
import asyncHandler from '../middleware/asyncHandler.js';
const router = Router();

router.get('/', asyncHandler(getPublishedRecipes));
router.get('/all', asyncHandler(getAllRecipes));
router.get('/:id', asyncHandler(getRecipeById));

export default router;
