import { Router } from 'express';
import {
  getRecipeById,
  getPublishedRecipes,
  getAllRecipes,
  postRecipeReport,
} from '../controllers/recipes.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import asyncHandler from '../middleware/asyncHandler.js';
const router = Router();

router.get('/', asyncHandler(getPublishedRecipes));
router.get('/all', asyncHandler(getAllRecipes));
router.get('/:id', asyncHandler(getRecipeById));

router.post('/:id/report', authenticate, asyncHandler(postRecipeReport));

export default router;
