import { fetchValidatedRecipes } from '../services/recipes.service';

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

export { getValidatedRecipes };
