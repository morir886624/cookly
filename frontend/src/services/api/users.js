import { toast } from 'react-toastify';
import fetchWithAuth from './apiClient';
import { API_URL } from './config';
import { DateTime } from 'luxon';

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

export const getFavorites = async (userId) => {
  const data = await fetchWithAuth(`${API_URL}/users/${userId}/favorites`, {
    method: 'GET',
  });

  return Array.isArray(data.recipes) ? data.recipes : [];
};

export const addFavorite = async (userId, recipeId) => {
  try {
    await fetchWithAuth(`${API_URL}/users/${userId}/favorites`, {
      method: 'POST',
      body: JSON.stringify({ recipeId }),
    });
    toast.success('Recette ajoutée aux favoris');
    return true;
  } catch (error) {
    if (!error.isAuthError) {
      toast.error(error.message || "Erreur lors de l'ajout aux favoris");
    }
  }
};

export const removeFavorite = async (userId, recipeId) => {
  try {
    await fetchWithAuth(`${API_URL}/users/${userId}/favorites/${recipeId}`, {
      method: 'DELETE',
    });
    toast.info('Recette retirée des favoris');
    return true;
  } catch (error) {
    if (!error.isAuthError) {
      toast.error(error.message || 'Erreur lors du retrait des favoris');
    }
  }
};

/* ------------------------------------------------------------- */
/*                       PROFILE CHANGES                         */
/* ------------------------------------------------------------- */

export const updateUserProfile = async (userId, { pseudonyme, email }) => {
  try {
    const data = await fetchWithAuth(`${API_URL}/users/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        ...(pseudonyme && { pseudonyme }),
        ...(email && { email }),
      }),
    });
    if (!data.user.emailChangeRequested) {
      toast.success('Profil mis à jour');
    }
    return data;
  } catch (error) {
    if (!error.isAuthError || !error.status) {
      toast.error(error.message || 'Erreur lors du signalement');
    }
  }
};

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

export const uploadUserAvatar = async (userId, file) => {
  try {
    const formData = new FormData();
    formData.append('avatar', file);

    const data = await fetchWithAuth(`${API_URL}/users/${userId}/avatar`, {
      method: 'PUT',
      body: formData,
    });
    toast.success('Photo mise à jour');

    return data;
  } catch (error) {
    if (!error.isAuthError) {
      toast.error(error.message || 'Erreur lors du changement de photo');
    }
  }
};

export const updatePreferences = async (userId, defaultServings) => {
  await fetchWithAuth(`${API_URL}/users/${userId}/preferences`, {
    method: 'PATCH',
    body: JSON.stringify({ defaultServings }),
  });
};

/* ------------------------------------------------------------- */
/*                         DELETE ACCOUNT                        */
/* ------------------------------------------------------------- */

export const deleteAccount = async (userId, confirmPassword) => {
  try {
    await fetchWithAuth(`${API_URL}/users/${userId}`, {
      method: 'DELETE',
      body: JSON.stringify({ confirmPassword }),
    });
    toast.warn('Compte supprimé. Contactez nous si vous pensez avoir fait une erreur', {
      autoClose: false,
    });
    return true;
  } catch (error) {
    if (!error.isAuthError || !error.status) {
      toast.error(error.message || 'Erreur lors de la suppression de compte.');
    }
  }
};

export const restoreAccount = async (userId) => {
  try {
    const response = await fetchWithAuth(`${API_URL}/users/${userId}/restore`, {
      method: 'PATCH',
    });
    toast.success(response.message || `Utilisateur ${userId} restauré`);
  } catch (error) {
    if (!error.isAuthError) {
      if (import.meta.env.DEV) console.error('restoreAccount error:', error);
      toast.error(error.message || 'Erreur lors de la restauration');
    }
  }
};

/* ------------------------------------------------------------- */
/*                         BAN/UNBAN                      */
/* ------------------------------------------------------------- */
/**
 * Ban a user (admin only)
 * @param {number} userId - User ID to ban
 * @param {string} reason - Reason for ban
 * @param {string} until - Ban end date (ISO string)
 * @returns {Promise<object>} Banned user info
 */
export const banUser = async (userId, reason, until) => {
  try {
    const data = await fetchWithAuth(`${API_URL}/users/${userId}/ban`, {
      method: 'PATCH',
      body: JSON.stringify({ reason, until }),
    });
    toast.success('Utilisateur banni');
    return data;
  } catch (error) {
    if (import.meta.env.DEV) console.error('banUser error:', error);
    toast.error(error || 'Erreur lors du bannissement');
  }
};

/**
 * Unban a user (admin only)
 * @param {number} userId - User ID to unban
 * @returns {Promise<object>} Unbanned user info
 */
export const unbanUser = async (userId) => {
  try {
    const data = await fetchWithAuth(`${API_URL}/users/${userId}/unban`, {
      method: 'PATCH',
    });
    toast.success('Utilisateur rétabli');
    return data;
  } catch (error) {
    toast.error(error || 'Erreur lors du rétablissement');
  }
};

/* ------------------------------------------------------------- */
/*                        Mes recettes API                       */
/* ------------------------------------------------------------- */

/**
 * Fetch all recipes created by the authenticated user
 * GET /users/:id/recipes?status=draft,published
 * @param {number} userId - User ID
 * @param {string} [status] - Optional comma-separated status filter
 * @returns {Promise<object>} { recipes: Array, total: number }
 */
export const getMyRecipes = async (userId, status) => {
  try {
    const queryParams = status ? `?status=${status}` : '';
    const data = await fetchWithAuth(`${API_URL}/users/${userId}/recipes${queryParams}`, {
      method: 'GET',
    });
    return data;
  } catch (error) {
    if (!error.isAuthError && !error.status) {
      if (import.meta.env.DEV) console.error('getMyRecipes error:', error);
    }
    return { recipes: [], total: 0 };
  }
};

/* ------------------------------------------------------------- */
/*                      GDPR Exports                             */
/* ------------------------------------------------------------- */

export const exportUserData = async (userId) => {
  const toastId = toast.loading('Export en cours....');
  try {
    const response = await fetch(`${API_URL}/users/${userId}/export`, {
      method: 'GET',
      credentials: 'include',
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error?.message || `Erreur ${response.status}`);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const date = DateTime.now().toISODate();
    const a = document.createElement('a');
    a.href = url;
    a.download = `mes-donnees-cookly-${date}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast.update(toastId, {
      render: 'Export téléchargé',
      type: 'success',
      isLoading: false,
      autoClose: 3000,
    });
  } catch (error) {
    toast.update(toastId, {
      render: error.message || "Erreur lors de l'export",
      type: 'error',
      isLoading: false,
      autoClose: 4000,
    });
  }
};
