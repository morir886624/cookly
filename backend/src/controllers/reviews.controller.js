import { submitReviewReport } from '../services/reviews.service.js';
import { ValidationError } from '../utils/errors.js';

/**
 * POST /api/reviews/:id/report
 * Report a review for policy violations
 *
 * Request:
 * - params: id (review ID)
 * - body: { reason, details?, authorId }
 * - auth: Bearer token (extracts userId)
 *
 * Response:
 * 201: { reportId, message }
 * 400: Validation error
 * 401: Unauthorized
 * 409: Self-report or duplicate report
 * 404: Review not found
 */
const postReviewReport = async (req, res) => {
  const reviewId = Number(req.params.id);
  const userId = req.user.user_id; // From JWT token
  const { reason, details, authorId } = req.body;

  if (!Number.isFinite(reviewId) || reviewId <= 0) {
    throw new ValidationError("ID d'avis invalide");
  }

  if (!reason || typeof reason !== 'string' || reason.trim() === '') {
    throw new ValidationError('Le motif du signalement est requis');
  }

  if (!authorId || typeof authorId !== 'number') {
    throw new ValidationError("L'ID de l'auteur de l'avis est requis");
  }

  const result = await submitReviewReport(reviewId, userId, reason, details || null, authorId);

  res.status(201).json(result);
};

export { postReviewReport };
