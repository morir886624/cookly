import fetchWithAuth from './apiClient';
import { API_URL } from './config';

/**
 * Fetch all users from the API (admin panel).
 * @returns {Promise<Array>} Array of user objects
 */
export const fetchAllUsers = async () => {
  const data = await fetchWithAuth(`${API_URL}/admin/users`, {
    method: 'GET',
  });
  return data;
};

// eslint-disable-next-line jsdoc/require-jsdoc
export const updateUserRole = async (userId, role) => {
  const data = await fetchWithAuth(`${API_URL}/users/${userId}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  });
  return data;
};

/* ------------------------------------------------------------- */
/*                        FAVORITES API                          */
/* ------------------------------------------------------------- */

/**
 * GET /users/:id/favorites
 * @returns {Promise<number[]>} Array of recipe IDs
 */

// eslint-disable-next-line jsdoc/require-jsdoc
export const getFavorites = async (userId) => {
  const data = await fetchWithAuth(`${API_URL}/users/${userId}/favorites`, {
    method: 'GET',
  });

  return Array.isArray(data.recipes) ? data.recipes : [];
};

// eslint-disable-next-line jsdoc/require-jsdoc
export const addFavorite = async (userId, recipeId) => {
  await fetchWithAuth(`${API_URL}/users/${userId}/favorites`, {
    method: 'POST',
    body: JSON.stringify({ recipeId }),
  });
  return true;
};

// eslint-disable-next-line jsdoc/require-jsdoc
export const removeFavorite = async (userId, recipeId) => {
  await fetchWithAuth(`${API_URL}/users/${userId}/favorites/${recipeId}`, {
    method: 'DELETE',
  });
  return true;
};
