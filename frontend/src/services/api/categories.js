import { API_URL } from './config';

export const fetchCategories = async () => {
  try {
    const response = await fetch(`${API_URL}/categories`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`HTTP ${response.status}: ${text || 'Failed to load categories'}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('fetchCategories error:', error);
    throw error;
  }
};
