import { fetchValidatedRecipes, fetchRecipeById } from '../services/recipes.service.js';
import { ForbiddenError } from '../utils/errors.js';

/**
 * GET /api/recipes
 * List Validated published recipes
 *
 * Responses:
 * 200: { recipes: [...], total: number }
 * 500: Server error
 */
const getValidatedRecipes = async (req, res) => {
  const recipes = await fetchValidatedRecipes();
  res.status(200).json({ recipes, total: recipes.length });
};

/**
 * GET /api/recipes/:id
 * Get a single recipe with full details
 *
 * Responses:
 * 200: { recipeId, title, description, ... ingredients, steps }
 * 404: Recipe not found
 * 403: Forbidden (draft/hidden/pending - auth required)
 * 500: Server error
 */
const getRecipeById = async (req, res) => {
  const { id } = req.params;
  const recipe = await fetchRecipeById(id);

  // TODO: check auth to allow owner/admin/modo to see different states
  if (recipe.status && recipe.status !== 'validated') {
    throw new ForbiddenError('Accès refusé à cette recette');
  }

  res.status(200).json(recipe);
};

export { getValidatedRecipes, getRecipeById };
