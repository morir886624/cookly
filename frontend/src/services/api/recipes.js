import { API_URL } from './config';

/**
 * Fetch published recipes.
 * @returns {Promise<object>} Array of recipe objects
 */
export const fetchPublishedRecipes = async () => {
  try {
    const response = await fetch(`${API_URL}/recipes`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      // Provide more context to debug
      const text = await response.text();
      throw new Error(
        `HTTP ${response.status}: ${text || 'Erreur lors de la récupération des recettes'}`
      );
    }

    const data = await response.json();

    return data.recipes;
  } catch (err) {
    // Log for debugging and rethrow for UI handling
    console.error('fetchPublishedRecipes error:', err);
    throw err;
  }
};

export const fetchRecipeById = async (recipeId) => {
  try {
    const response = await fetch(`${API_URL}/recipes/${recipeId}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      // Provide more context to debug
      const text = await response.text();
      throw new Error(
        `HTTP ${response.status}: ${text || 'Erreur lors de la récupération de la recette'}`
      );
    }
    const data = await response.json();
    return data;
  } catch (err) {
    // Log for debugging and rethrow for UI handling
    console.error('fetchPublishedRecipes error:', err);
    throw err;
  }
};
