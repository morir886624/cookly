import { API_URL_MOCK } from './config';

/**
 * Fetch all recipes from the API (admin panel).
 * @returns {Promise<object>} Array of recipe objects
 */
export const fetchRecipes = async () => {
  try {
    const response = await fetch(`${API_URL_MOCK}/recipes`, {
      method: 'GET',
      // No need for Content-Type on a GET request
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
    console.error('fetchRecipes error:', err);
    throw err;
  }
};
