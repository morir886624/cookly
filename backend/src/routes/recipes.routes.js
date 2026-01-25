import { Router } from 'express';
import { getValidatedRecipes } from '../controllers/recipes.controller.js';

const router = Router();

router.get('/', getValidatedRecipes);

export default router;
