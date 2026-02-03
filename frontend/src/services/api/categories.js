import { API_URL_MOCK } from './config';

export const fetchCategories = async () => {
  try {
    const response = await fetch(`${API_URL_MOCK}/categories`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Erreur lors du chargement des catégories');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('fetchCategories error:', error);
    throw error;
  }
};
