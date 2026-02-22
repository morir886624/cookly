import { toast } from 'react-toastify';
import fetchWithAuth from './apiClient';
import { API_URL } from './config';

const url = `${API_URL}/tags`;

export const fetchTags = async () => {
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Erreur lors du chargement des tags');
    }

    const data = await response.json();
    return data.tags;
  } catch (err) {
    if (import.meta.env.DEV) console.error('fetchTags error:', err);
    throw err;
  }
};

export const createTag = async (label) => {
  try {
    const response = await fetchWithAuth(url, {
      method: 'POST',
      body: JSON.stringify({ label }),
    });
    toast.success('Nouveau tag créé');
    return response;
  } catch (err) {
    if (import.meta.env.DEV) console.error('createTag error:', err);
    toast.error(err.message || 'Erreur lors de la création du tag');
  }
};

export const updateTag = async (tagId, label) => {
  try {
    const response = await fetchWithAuth(`${url}/${tagId}`, {
      method: 'PATCH',
      body: JSON.stringify({ label }),
    });
    toast.success('Tag mis à jour');
  } catch (err) {
    if (import.meta.env.DEV) console.error('updateTag error:', err);
    toast.error(err.message || 'Erreur lors de la mise à jour du tag');
  }
};

export const deleteTag = async (tagId) => {
  try {
    const response = await fetchWithAuth(`${url}/${tagId}`, {
      method: 'DELETE',
    });
    toast.success('Tag supprimé');
  } catch (err) {
    if (import.meta.env.DEV) console.error('deleteTag error:', err);
    toast.error(err.message || 'Erreur lors de la suppression du tag');
  }
};
