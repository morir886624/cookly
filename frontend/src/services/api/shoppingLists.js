import fetchWithAuth from './apiClient';
import { API_URL } from './config';
import { toast } from 'react-toastify';
const endpoint = `${API_URL}/shopping-lists`;

// Named lists

export const fetchUserShoppingLists = async () => {
  try {
    const data = await fetchWithAuth(`${endpoint}`, {
      method: 'GET',
    });
    return data.shoppingLists;
  } catch (err) {
    // Log for debugging and rethrow for UI handling
    if (import.meta.env.DEV) console.error('fetchUserShoppingLists error:', err);
    throw err;
  }
};

export const fetchShoppingListById = async (id) => {
  try {
    const data = await fetchWithAuth(`${endpoint}/${id}`, {
      method: 'GET',
    });
    return data;
  } catch (err) {
    // Log for debugging and rethrow for UI handling
    if (import.meta.env.DEV) console.error('fetchShoppingListById error:', err);
    throw err;
  }
};

export const saveShoppingList = async (name, items) => {
  try {
    const data = await fetchWithAuth(`${endpoint}`, {
      method: 'POST',
      body: JSON.stringify({ name, items }),
    });

    toast.success(`Liste "${name}" sauvegardée`, { toastId: 'shopping-list-action' });
    return data;
  } catch (err) {
    if (import.meta.env.DEV) console.error('saveShoppingList error:', err);
    toast.error(err.message || 'Erreur lors de la sauvegarde');
  }
};

export const deleteShoppingList = async (id, name, silent = false) => {
  try {
    await fetchWithAuth(`${endpoint}/${id}`, {
      method: 'DELETE',
    });

    if (!silent) toast.warning(`Liste "${name}" supprimée`);
  } catch (err) {
    if (import.meta.env.DEV) console.error('deleteShoppingList error:', err);
    toast.error('Erreur lors de la suppression');
  }
};

// Active list (auto-sync)

export const fetchActiveShoppingList = async () => {
  try {
    const activeShoppingList = await fetchWithAuth(`${endpoint}/active`, {
      method: 'GET',
    });
    return activeShoppingList;
  } catch (err) {
    if (import.meta.env.DEV) console.warn('fetchActiveShoppingList:', err.message);
  }
};

export const saveActiveShoppingList = async (data) => {
  try {
    const upserted = await fetchWithAuth(`${endpoint}/active`, {
      method: 'PUT',
      body: JSON.stringify({ data }),
    });
    return upserted;
  } catch (err) {
    // Silent 404 in prod
    if (import.meta.env.DEV) console.warn('saveActiveShoppingList:', err.message);
  }
};

export const deleteActiveShoppingList = async () => {
  try {
    await fetchWithAuth(`${endpoint}/active`, {
      method: 'DELETE',
    });
  } catch (err) {
    if (import.meta.env.DEV) console.warn('deleteActiveShoppingList:', err.message);
  }
};
