import { toast } from 'react-toastify';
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

/* ------------------------------------------------------------- */
/*                       PROFILE CHANGES                          */
/* ------------------------------------------------------------- */

// eslint-disable-next-line jsdoc/require-jsdoc
export const updateUserProfile = async (userId, { username, email }) => {
  try {
    const data = await fetchWithAuth(`${API_URL}/users/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        ...(username && { username }),
        ...(email && { email }),
      }),
    });
    toast.success('Profil mis à jour');
    return data;
  } catch (error) {
    if (!error.isAuthError || !error.status) {
      toast.error(error.message || 'Erreur lors du signalement');
    }
  }
};

// eslint-disable-next-line jsdoc/require-jsdoc
export const updateUserPassword = async (userId, { oldPassword, newPassword }) => {
  try {
    const data = await fetchWithAuth(`${API_URL}/users/${userId}/password`, {
      method: 'PUT',
      body: JSON.stringify({ oldPassword, newPassword }),
    });
    toast.success(
      'Modification prise en compte, un e-mail vous à été envpoyé pour confirmer votre identité',
      { autoClose: false }
    );
    return data;
  } catch (error) {
    if (!error.isAuthError || !error.status) {
      toast.error(error.message || 'Erreur lors du signalement');
    }
  }
};

// eslint-disable-next-line jsdoc/require-jsdoc
export const uploadUserAvatar = async (userId, file) => {
  const formData = new FormData();
  formData.append('avatar', file);

  const data = await fetchWithAuth(`${API_URL}/users/${userId}/avatar`, {
    method: 'PUT',
    body: formData,
  });
  toast.success('Photo mise à jour');

  return data;
};

// eslint-disable-next-line jsdoc/require-jsdoc
export const deleteAccount = async (userId, confirmPassword) => {
  try {
    await fetchWithAuth(`${API_URL}/users/${userId}`, {
      method: 'DELETE',
      body: JSON.stringify({ confirmPassword }),
    });
    toast.success(
      'Compte marqué pour suppression. Vous pouvez annuler cette action en vous reconnectant et en acédant à la page "Profil" dans les 30 prochains jours',
      { autoClose: false }
    );
    return true;
  } catch (error) {
    if (!error.isAuthError || !error.status) {
      toast.error(error.message || 'Erreur lors de la suppression de compte.');
    }
  }
};
