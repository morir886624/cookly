import { API_URL } from '../api/config.js';
import fetchWithAuth from './apiClient.js';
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

// eslint-disable-next-line jsdoc/require-jsdoc
export const createReview = async (recipeId, review) => {
  const data = await fetchWithAuth(`${API_URL}/recipes/${recipeId}/reviews`, {
    method: 'POST',
    body: JSON.stringify({
      qualityRating: review.qualityRating,
      perceivedDifficulty: review.perceivedDifficulty,
      comment: review.comment,
    }),
  });

  return data;
};
