import { API_URL } from './config';

/**
 * Fetch all recipes from the API (admin panel).
 * @returns {Promise<object>} Array of recipe objects
 */
export const fetchRecipes = async () => {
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
    console.log(data);

    return data;
  } catch (err) {
    // Log for debugging and rethrow for UI handling
    console.error('fetchRecipes error:', err);
    throw err;
  }
};
