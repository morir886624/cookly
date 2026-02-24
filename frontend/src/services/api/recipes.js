import fetchWithAuth from './apiClient';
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
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Erreur lors de la récupération des recettes');
    }

    const data = await response.json();
    return data.recipes;
  } catch (err) {
    // Log for debugging and rethrow for UI handling
    if (import.meta.env.DEV) console.error('fetchPublishedRecipes error:', err);
    throw err;
  }
};

// eslint-disable-next-line jsdoc/require-jsdoc
export const fetchRecipeById = async (recipeId) => {
  try {
    const response = await fetch(`${API_URL}/recipes/${recipeId}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Erreur lors de la récupération de la recette');
    }
    const data = await response.json();
    return data;
  } catch (err) {
    // Log for debugging and rethrow for UI handling
    if (import.meta.env.DEV) console.error('fetchById:', err);
    throw err;
  }
};

/**
 * Fetch Recipes by status
 * @param {number} recipeStatus - ID of the status being searched for
 * @returns {Promise<object>} Array of recipe objects
 */
export const fetchRecipesByStatus = async (recipeStatus) => {
  const data = await fetchWithAuth(`${API_URL}/recipes/all?status=${recipeStatus}`, {
    method: 'GET',
  });
  return data;
};

/**
 * @param {number} recipeId - ID of the recipe
 * @param {string} status - pending, hidden ...
 * @returns {Promise<object>}
 */
export const updateRecipeStatus = async (recipeId, status) => {
  const data = await fetchWithAuth(`${API_URL}/recipes/${recipeId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return data;
};

/**
 *
 * @param {Object} recipeData - The recipe data to submit
 * @returns {Promise<object>} The response from the API
 */
export const submitRecipe = async (recipeData) => {
  const data = await fetchWithAuth(`${API_URL}/recipes`, {
    method: 'POST',
    body: JSON.stringify(recipeData),
  });
  return data;
};

export const updateRecipeBadge = async (recipeId, badge) => {
  const data = await fetchWithAuth(`${API_URL}/recipes/${recipeId}/badge`, {
    method: 'PATCH',
    body: JSON.stringify({ badge }),
  });
  return data;
};
