import {
  fetchReviewById,
  submitReviewReport,
  updateUserReview,
  removeUserReview,
} from '../services/reviews.service.js';
import { ValidationError } from '../utils/errors.js';

/**
 * GET /api/reviews/:id
 * Get review details
 *
 * Response:
 * 200: {
 *   id: number,
 *   recipeId: number,
 *   userId: number,
 *   qualityRating: number | null,
 *   perceivedDifficulty: number | null,
 *   comment: string | null,
 *   author: {
 *     id: number,
 *     pseudonyme: string
 *   },
 *   recipe: {
 *     id: number,
 *     title: string
 *   } | null,
 *   createdAt: date,
 *   updatedAt: date
 * }
 * 404: Review not found
 * 500: Server error
 */
const getReviewById = async (req, res) => {
  const reviewId = Number(req.params.id);

  if (!Number.isFinite(reviewId) || reviewId <= 0) {
    throw new ValidationError("ID d'avis invalide");
  }

  const review = await fetchReviewById(reviewId);

  res.status(200).json(review);
};

/**
 * POST /api/reviews/:id/report
 * Report a review
 */
const postReviewReport = async (req, res) => {
  const reviewId = Number(req.params.id);
  const reporterId = req.user.userId;
  const reporterRole = req.user.role;
  const { reason, details, authorId } = req.body;

  if (!Number.isFinite(reviewId) || reviewId <= 0) {
    throw new ValidationError("ID d'avis invalide");
  }

  if (!reason) {
    throw new ValidationError('Le motif du signalement est requis');
  }

  if (!Number.isFinite(authorId)) {
    throw new ValidationError("L'ID de l'auteur de l'avis est requis");
  }

  const result = await submitReviewReport(
    reviewId,
    reporterId,
    reporterRole,
    reason,
    details,
    authorId
  );

  res.status(201).json(result);
};

/**
 * PATCH /api/reviews/:id
 * Update a review (partial update)
 *
 * Request body:
 * { qualityRating?, perceivedDifficulty?, comment? }
 */
const patchReview = async (req, res) => {
  const reviewId = Number(req.params.id);
  const userId = req.user.userId;
  const { qualityRating, perceivedDifficulty, comment } = req.body;

  if (!Number.isFinite(reviewId) || reviewId <= 0) {
    throw new ValidationError("ID d'avis invalide");
  }

  if (qualityRating != null) {
    if (!Number.isFinite(qualityRating) || qualityRating < 1 || qualityRating > 5) {
      throw new ValidationError('La note de qualité doit être entre 1 et 5');
    }
  }

  if (perceivedDifficulty != null) {
    if (
      !Number.isFinite(perceivedDifficulty) ||
      perceivedDifficulty < 1 ||
      perceivedDifficulty > 3
    ) {
      throw new ValidationError('La note de difficulté doit être entre 1 et 3');
    }
  }

  if (qualityRating == null && perceivedDifficulty == null && comment == null) {
    throw new ValidationError('Au moins un champ doit être fourni pour la mise à jour');
  }

  const result = await updateUserReview(
    reviewId,
    userId,
    qualityRating,
    perceivedDifficulty,
    comment
  );

  res.status(200).json(result);
};

/**
 * DELETE /api/reviews/:id
 * Delete a review
 */
const deleteReviewController = async (req, res) => {
  const reviewId = Number(req.params.id);
  const userId = req.user.userId;
  const role = req.user.role;
  if (!Number.isFinite(reviewId) || reviewId <= 0) {
    throw new ValidationError("ID d'avis invalide");
  }

  await removeUserReview(reviewId, userId, role);

  res.status(204).send();
};

export { getReviewById, postReviewReport, patchReview, deleteReviewController };
