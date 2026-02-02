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

/**
 * Fetch Recipes by status
 * @param {number} recipeStatus - ID of the status being searched for
 * @returns {Promise<object>} Array of recipe objects 
 */
export const fetchRecipesByStatus = async(recipeStatus) => {
  try {
    const response = await fetch(`${API_URL}/recipes/all?status=${recipeStatus}`, {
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
    return data;
  } catch (err) {
    // Log for debugging and rethrow for UI handling
    console.error('fetchRecipeByStatus error:', err);
    throw err;
  }
};

/**
 * @param {number} recipeId - ID of the recipe
 * @param {string} status - pending, hidden ...
 * @returns {Promise<object>}
 */
export const updateRecipeStatus = async(recipeId, status) => {
  try {
    const response = await fetch(`${API_URL}/recipes/${recipeId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(
        `HTTP ${response.status}: ${text || 'Erreur du changement de statut'}`
      );
    }
    return await response.json();
  } catch (err) {
    // Log for debugging and rethrow for UI handling
    console.error('updateRecipeStatus error:', err);
    throw err;
  }
}