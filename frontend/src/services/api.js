
// src/services/api.js

const API_URL = 'http://localhost:3000'; // base URL directe

export const fetchFoodList = async () => {
  try {
    const response = await fetch(`${API_URL}/recipes`, {
      method: 'GET',
      // No need for Content-Type on a GET request
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      // Provide more context to debug
      const text = await response.text();
      throw new Error(`HTTP ${response.status}: ${text || 'Failed to load products'}`);
    }

    // FakeStore returns an array of products
    const data = await response.json();
    return data; // e.g., [{ id, title, price, description, category, image, ...}]
  } catch (err) {
    // Log for debugging and rethrow for UI handling
    console.error('fetchFoodList error:', err);
    throw err;
  }
};
