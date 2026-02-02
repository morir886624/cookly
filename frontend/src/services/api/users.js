import { API_URL } from './config';

/**
 * Fetch all users from the API (admin panel).
 * @returns {Promise<Array>} Array of user objects
 */
export const fetchAllUsers = async () => {
  try {
    const response = await fetch(`${API_URL}/admin/users`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(
        `HTTP ${response.status}: ${text || 'Erreur lors de la récupération des utilisateurs'}`
      );
    }

    return await response.json();
  } catch (error) {
    console.error('fetchUsers error:', error);
    throw error;
  }
};

/**
 * Update a user's role (promotion/demotion).
 */
export const updateUserRole = async (userId, role) => {
  try {
    const response = await fetch(`${API_URL}/users/${userId}/role`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`HTTP ${response.status}: ${text || 'Erreur mise à jour rôle'}`);
    }

    return await response.json();
  } catch (error) {
    console.error('updateUserRole error:', error);
    throw error;
  }
};

/* ------------------------------------------------------------- */
/*                        FAVORITES API                          */
/* ------------------------------------------------------------- */

/**
 * GET /users/:id/favorites
 * @returns {Promise<number[]>} Array of recipe IDs
 */

export const getFavorites = async (userId) => {
  const response = await fetch(`${API_URL}/users/${userId}/favorites`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`HTTP ${response.status}: ${text || 'Erreur récupération favoris'}`);
  }

  const data = await response.json();

  return Array.isArray(data.recipes) ? data.recipes : [];
};

export const addFavorite = async (userId, recipeId) => {
  const response = await fetch(`${API_URL}/users/${userId}/favorites`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ recipeId }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`HTTP ${response.status}: ${text || 'Erreur ajout favori'}`);
  }

  return true;
};

export const removeFavorite = async (userId, recipeId) => {
  const response = await fetch(`${API_URL}/users/${userId}/favorites/${recipeId}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`HTTP ${response.status}: ${text || 'Erreur suppression favori'}`);
  }

  return true;
};
