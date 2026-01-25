import { error } from 'node:console';
import { fetchValidatedRecipes, fetchRecipeById } from '../services/recipes.service';

/**
 * GET /api/recipes
 * List Validated published recipes
 *
 * Responses:
 * 200: { recipes: [...], total: number }
 * 500: Server error
 */
const getValidatedRecipes = async (req, res) => {
  try {
    const recipes = await fetchValidatedRecipes();
    res.status(200).json({ recipes, total: recipes.length });
  } catch (error) {
    console.error('getValidatedRecipes error', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Erreur serveur lors de la récupération des recettes',
      },
    });
  }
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
  try {
    const { id } = req.params;
    const recipe = await fetchRecipeById(id);
    console.log(recipe.status);

    // TODO: check authto allow owner/admin/modo to see different states
    if (recipe.status && recipe.status !== 'validated') {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'Accès refusé à cette recette',
        },
      });
    }

    return res.status(200).json(recipe);
  } catch (error) {
    console.error('getRecipeById error', error);
    if (error.message === 'Aucune recette trouvée') {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Recette introuvable',
        },
      });
    }
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Erreur serveur lors de la récupération de la recette',
      },
    });
  }
};

export { getValidatedRecipes, getRecipeById };
