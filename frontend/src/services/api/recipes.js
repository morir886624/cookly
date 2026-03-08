import { toast } from 'react-toastify';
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

export const fetchRecipeById = async (recipeId) => {
  try {
    const response = await fetch(`${API_URL}/recipes/${recipeId}`, {
      method: 'GET',
      credentials: 'include',
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Erreur lors de la récupération de la recette');
    }
    return await response.json();
  } catch (err) {
    // Log for debugging and rethrow for UI handling
    if (import.meta.env.DEV) console.error('fetchById:', err);
    throw err;
  }
};

export const fetchRecipeForEdit = async (recipeId) => {
  const data = await fetchWithAuth(`${API_URL}/recipes/${recipeId}/edit`, {
    method: 'GET',
  });
  return data;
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
 * @param {object} recipeData - The recipe data to submit
 * @returns {Promise<object>} The response from the API
 */
export const submitRecipe = async (recipeData) => {
  const data = await fetchWithAuth(`${API_URL}/recipes`, {
    method: 'POST',
    body: JSON.stringify(recipeData),
  });
  return data;
};

export const updateRecipe = async (recipeId, recipeData) => {
  const data = await fetchWithAuth(`${API_URL}/recipes/${recipeId}`, {
    method: 'PATCH',
    body: JSON.stringify(recipeData),
  });
  return data;
};

export const updateRecipeBadge = async (recipeId, badge) => {
  try {
    const data = await fetchWithAuth(`${API_URL}/recipes/${recipeId}/badge`, {
      method: 'PATCH',
      body: JSON.stringify({ badge }),
    });
    toast.success('Badge mis à jour');
    return data;
  } catch (err) {
    toast.error(err.message || 'Erreur lors de la mise à jour du badge');
    if (import.meta.env.DEV) console.error('updateRecipeBadge:', err);
  }
};

export const uploadRecipePhoto = async (file) => {
  try {
    const formData = new FormData();
    formData.append('photo', file);
    const data = await fetchWithAuth(`${API_URL}/recipes/photo`, {
      method: 'POST',
      body: formData,
    });
    return data;
  } catch (error) {
    toast.error(error.message || "Erreur lors de l'upload de la photo");
    if (import.meta.env.DEV) console.error('uploadRecipePhoto:', error);
  }
};

export const validateRecipeRefs = async (refs) => {
  try {
    const data = await fetchWithAuth(`${API_URL}/recipes/validate-refs`, {
      method: 'POST',
      body: JSON.stringify(refs),
    });
    return data;
  } catch (error) {
    if (import.meta.env.DEV) console.error('validateRecipeRefs:', error);
    return null;
  }
};
/**
 * Soft delete a recipe by ID (sets deleted_at, row stays in DB)
 * @param {number} recipeId - ID of the recipe to archive
 * @returns {Promise<void>}
 * @throws {Error} 401 | 403 | 404
 */
export const deleteRecipe = async (recipeId) => {
  try {
    await fetchWithAuth(`${API_URL}/recipes/${recipeId}`, {
      method: 'DELETE',
    });
    toast.success('Recette supprimée.');
  } catch (err) {
    toast.error(err.message || 'Erreur lors de la suppression de la recette');
    if (import.meta.env.DEV) console.error('deleteRecipe:', err);
    throw err;
  }
};
