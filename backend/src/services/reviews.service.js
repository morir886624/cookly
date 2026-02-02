import { createCommentReport, findReviewById } from '../repositories/reviews.repository.js';
import { ConflictError, NotFoundError } from '../utils/errors.js';

/**
 * Submit a report for a review
 * Validates review exists, prevents self-reporting, prevents duplicate reports
 */
const submitReviewReport = async (reviewId, reporterId, reason, details, authorId) => {
  const review = await findReviewById(reviewId);
  if (!review) {
    throw new NotFoundError('Avis non trouvé');
  }

  if (authorId === reporterId) {
    throw new ConflictError('Vous ne pouvez pas signaler votre propre avis');
  }

  try {
    await createCommentReport(reviewId, reporterId, reason, details);

    return {
      reportId: `${reviewId}-${reporterId}`,
      message: "Avis signalé avec succès. Notre équipe de modération l'examinera.",
    };
  } catch (error) {
    if (error.code === 'P2002') {
      throw new ConflictError('Vous avez déjà signalé cet avis');
    }
    throw error;
  }
};

export { submitReviewReport };
