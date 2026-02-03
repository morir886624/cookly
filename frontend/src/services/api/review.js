import { API_URL } from '../api/config.js';
// -------------------- REVIEWS --------------------

export const fetchReviewsByRecipe = async (recipeId) => {
  try {
    const response = await fetch(`${API_URL}/recipes/${recipeId}/reviews`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Erreur lors du chargement des avis');
    }

    const data = await response.json();
    return data;
  } catch (err) {
    console.error('fetchReviewsByRecipe error:', err);
    throw err;
  }
};

export const createReview = async (recipeId, review) => {
  try {
    const response = await fetch(`${API_URL}/reviews`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...review,
        recipeId,
        createdAt: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || "Erreur lors de la création de l'avis");
    }

    const data = await response.json();
    return data;
  } catch (err) {
    console.error('createReview error:', err);
    throw err;
  }
};
