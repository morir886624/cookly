import fetchWithAuth from './apiClient';
import { API_URL } from './config';
import { toast } from 'react-toastify';
const endpoint = `${API_URL}/shopping-lists`;

export const fetchUserShoppingLists = async () => {
  try {
    const data = await fetchWithAuth(`${endpoint}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    return data.shoppingLists;
  } catch (err) {
    // Log for debugging and rethrow for UI handling
    console.error('fetchUserShoppingLists error:', err);
    throw err;
  }
};

export const fetchShoppingListById = async (id) => {
  try {
    const data = await fetchWithAuth(`${endpoint}/${id}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });
    return data;
  } catch (err) {
    // Log for debugging and rethrow for UI handling
    console.error('fetchShoppingListById error:', err);
    throw err;
  }
};

export const saveShoppingList = async (name, items) => {
  try {
    const data = await fetchWithAuth(`${endpoint}`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
      },
      body: JSON.stringify({ name, items }),
    });

    toast.success(`Liste ${name} sauvegardée`);
    return data;
  } catch (err) {
    console.error('saveShoppingList error:', err);
    toast.error(err.message || 'Erreur lors de la sauvegarde');
  }
};

export const deleteShoppingList = async (id, name) => {
  try {
    await fetchWithAuth(`${endpoint}/${id}`, {
      method: 'DELETE',
      headers: {
        Accept: 'application/json',
      },
    });

    toast.warning(`Liste ${name} supprimée`);

    // return data;
  } catch (err) {
    console.error('deleteShoppingList error:', err);
    toast.error('Erreur lors de la suppression');
  }
};
