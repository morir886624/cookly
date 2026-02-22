// services/api/review.js
import { API_URL } from './config';
import fetchWithAuth from './apiClient.js';

/**
 * Fetch all reviews for a recipe
 *
 * GET /recipes/:recipeId/reviews
 *
 * @param {number} recipeId - Recipe ID
 * @returns {Promise<{reviews: Array, total: number, averageQuality: number, averageDifficulty: number}>}
 * @throws {Error} If request fails
 */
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

    return await response.json();
  } catch (err) {
    if (import.meta.env.DEV) console.error('fetchReviewsByRecipe error:', err);
    throw err;
  }
};

/**
 * Fetch a single review by ID
 *
 * GET /reviews/:reviewId
 *
 * @param {number} reviewId - Review ID
 * @returns {Promise<object>} Review details
 * @throws {Error} If request fails
 */
export const fetchReviewById = async (reviewId) => {
  try {
    const response = await fetch(`${API_URL}/reviews/${reviewId}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || "Erreur lors du chargement de l'avis");
    }

    return await response.json();
  } catch (err) {
    if (import.meta.env.DEV) console.error('fetchReviewById error:', err);
    throw err;
  }
};

/**
 * Validate review payload
 *
 * @param {object} payload - Review data
 * @throws {Error} If validation fails
 */
const validateReviewPayload = (payload) => {
  const { qualityRating, perceivedDifficulty, comment } = payload;

  const hasQualityRating = qualityRating !== undefined && qualityRating !== null;
  const hasPerceivedDifficulty = perceivedDifficulty !== undefined && perceivedDifficulty !== null;
  const hasComment = comment !== undefined && comment !== null && comment.trim() !== '';

  if (!hasQualityRating && !hasPerceivedDifficulty && !hasComment) {
    throw new Error('Au moins une note ou un commentaire est requis');
  }

  if (hasQualityRating) {
    if (typeof qualityRating !== 'number' || qualityRating < 1 || qualityRating > 5) {
      throw new Error('La note de qualité doit être entre 1 et 5');
    }
  }

  if (hasPerceivedDifficulty) {
    if (
      typeof perceivedDifficulty !== 'number' ||
      perceivedDifficulty < 1 ||
      perceivedDifficulty > 3
    ) {
      throw new Error('La note de difficulté doit être entre 1 et 3');
    }
  }

  if (hasComment && comment.length > 1000) {
    throw new Error('Le commentaire ne peut pas dépasser 1000 caractères');
  }
};

/**
 * Create a new review
 *
 * POST /recipes/:recipeId/reviews
 *
 * @param {number} recipeId - Recipe ID
 * @param {object} payload - Review data
 * @param {number} [payload.qualityRating] - Quality rating (1-5)
 * @param {number} [payload.perceivedDifficulty] - Difficulty rating (1-3)
 * @param {string} [payload.comment] - Comment text
 * @returns {Promise<{reviewId: number, message: string}>}
 * @throws {Error} If validation or request fails
 */
export const createReview = async (recipeId, payload) => {
  // Validate payload
  validateReviewPayload(payload);

  const data = await fetchWithAuth(`${API_URL}/recipes/${recipeId}/reviews`, {
    method: 'POST',
    body: JSON.stringify({
      qualityRating: payload.qualityRating || null,
      perceivedDifficulty: payload.perceivedDifficulty || null,
      comment: payload.comment || null,
    }),
  });

  return data;
};

/**
 * Update an existing review
 *
 * PATCH /reviews/:reviewId
 *
 * @param {number} reviewId - Review ID
 * @param {object} payload - Review data to update
 * @param {number} [payload.qualityRating] - Quality rating (1-5)
 * @param {number} [payload.perceivedDifficulty] - Difficulty rating (1-3)
 * @param {string} [payload.comment] - Comment text
 * @returns {Promise<{message: string}>}
 * @throws {Error} If validation or request fails
 */
export const updateReview = async (reviewId, payload) => {
  // Validate payload
  validateReviewPayload(payload);

  const data = await fetchWithAuth(`${API_URL}/reviews/${reviewId}`, {
    method: 'PATCH',
    body: JSON.stringify({
      qualityRating: payload.qualityRating || null,
      perceivedDifficulty: payload.perceivedDifficulty || null,
      comment: payload.comment || null,
    }),
  });

  return data;
};

/**
 * Delete a review
 *
 * DELETE /reviews/:reviewId
 *
 * @param {number} reviewId - Review ID
 * @returns {Promise<void>} No content (204)
 * @throws {Error} If request fails
 */
export const deleteReview = async (reviewId) => {
  await fetchWithAuth(`${API_URL}/reviews/${reviewId}`, {
    method: 'DELETE',
  });

  // DELETE returns 204 No Content, so no data to return
  return;
};

/**
 * Report a review
 *
 * POST /reviews/:reviewId/report
 *
 * @param {number} reviewId - Review ID to report
 * @param {object} payload - Report data
 * @param {string} payload.reason - Reason for the report
 * @param {string} [payload.details] - Additional details
 * @param {number} payload.authorId - Author ID of the review
 * @returns {Promise<{reportId: string, message: string}>}
 * @throws {Error} If request fails
 */
export const reportReview = async (reviewId, payload) => {
  if (!payload.reason) {
    throw new Error('Le motif du signalement est requis');
  }

  if (!Number.isFinite(payload.authorId)) {
    throw new Error("L'ID de l'auteur est requis");
  }

  const data = await fetchWithAuth(`${API_URL}/reviews/${reviewId}/report`, {
    method: 'POST',
    body: JSON.stringify({
      reason: payload.reason,
      details: payload.details || '',
      authorId: payload.authorId,
    }),
  });

  return data;
};
