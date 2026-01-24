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

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('fetchUsers error:', error);
    throw error;
  }
};
/**
 * Update a user's role (promotion/demotion).
 * @param {number} userId - User ID to update
 * @param {string} role - Role to assign ('user' or 'moderator')
 * @returns {Promise<object>} Response message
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
