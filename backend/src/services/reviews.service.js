import {
  createCommentReport,
  findReviewById,
  updateReview,
  deleteReview,
  hideReview,
} from '../repositories/reviews.repository.js';
import { updateReportStatus } from '../repositories/reports.repository.js';
import { ConflictError, ForbiddenError, NotFoundError } from '../utils/errors.js';

/**
 * Transform DB review to API review (camelCase)
 *
 * @param {object} dbReview
 * @returns {object}
 */
const transformReview = (dbReview) => ({
  id: dbReview.reviews_id,
  recipeId: dbReview.recipe_id,
  userId: dbReview.user_id,
  qualityRating: dbReview.quality_rating,
  perceivedDifficulty: dbReview.perceived_difficulty,
  comment: dbReview.comment_text,
  createdAt: dbReview.created_at,
  updatedAt: dbReview.updated_at,
  author: {
    authorId: dbReview.users.user_id,
    pseudonyme: dbReview.users.pseudonyme,
  },
  recipe: dbReview.recipes
    ? {
        id: dbReview.recipes.recipe_id,
        title: dbReview.recipes.title,
      }
    : null,
});

/**
 * Fetch a single review by ID with full details
 */
const fetchReviewById = async (reviewId) => {
  const review = await findReviewById(reviewId);

  if (!review) {
    throw new NotFoundError('Avis non trouvé');
  }

  return transformReview(review);
};

/**
 * Submit a report for a review
 */
const submitReviewReport = async (
  reviewId,
  reporterId,
  reporterRole,
  reason,
  details,
  authorId
) => {
  const review = await findReviewById(reviewId);

  if (!review) {
    throw new NotFoundError('Avis non trouvé');
  }

  if (authorId === reporterId) {
    throw new ConflictError('Vous ne pouvez pas signaler votre propre avis');
  }

  try {
    const report = await createCommentReport(reviewId, reporterId, reason, details);

    if (reporterRole === 'moderator' || reporterRole === 'admin') {
      await hideReview(reviewId);
      await updateReportStatus(report.report_id, 'review', {
        status: 'hidden',
        treatedBy: reporterId,
        resolution: 'hidden',
      });
    }

    return {
      reportId: `${reviewId}-${reporterId}`,
      message:
        reporterRole === 'moderator' || reporterRole === 'admin'
          ? 'Avis signalé et masqué'
          : "Avis signalé avec succès. Notre équipe de modération l'examinera.",
    };
  } catch (error) {
    if (error.code === 'P2002') {
      throw new ConflictError('Vous avez déjà signalé cet avis');
    }
    throw error;
  }
};

/**
 * Update a review
 */
const updateUserReview = async (
  reviewId,
  userId,
  qualityRating,
  perceivedDifficulty,
  commentText
) => {
  const review = await findReviewById(reviewId);

  if (!review) {
    throw new NotFoundError('Avis non trouvé');
  }

  if (review.users.user_id !== userId) {
    throw new ForbiddenError("Vous n'êtes pas autorisé à modifier cet avis");
  }

  await updateReview(reviewId, qualityRating, perceivedDifficulty, commentText);

  return {
    message: 'Avis modifié avec succès',
  };
};

/**
 * Delete a review
 */
const removeUserReview = async (reviewId, userId, role) => {
  const review = await findReviewById(reviewId);

  if (!review) {
    throw new NotFoundError('Avis non trouvé');
  }

  if (review.users.user_id !== userId && role !== 'admin') {
    throw new ForbiddenError("Vous n'êtes pas autorisé à supprimer cet avis");
  }

  await deleteReview(reviewId);
};

export { fetchReviewById, submitReviewReport, updateUserReview, removeUserReview };
