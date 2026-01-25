import { Router } from 'express';
import { getRecipeById, getValidatedRecipes } from '../controllers/recipes.controller.js';

const router = Router();

router.get('/', getValidatedRecipes);
router.get('/:id', getRecipeById);

export default router;
