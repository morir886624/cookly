import { prisma } from '../config/database';

const findReviewById = async (reviewId) => {
  return prisma.reviews.findUnique({
    where: { reviews_id: reviewId },
    include: {
      users: {
        select: { user_id: true, pseudonyme: true },
      },
    },
  });
};

const createCommentReport = async (reviewId, reporterId, reason, details) => {
  return prisma.comment_reports.create({
    data: {
      reviews_id: reviewId,
      user_id: reporterId,
      reason,
      details,
    },
  });
};

/**
 * Find an existing review by user and recipe
 * Uses the unique constraint on [recipe_id, user_id]
 *
 * @param {number} userId - User ID
 * @param {number} recipeId - Recipe ID
 * @returns {Promise<object|null>} Review object or null if not found
 */
const findUserReviewForRecipe = async (userId, recipeId) => {
  return prisma.reviews.findUnique({
    where: {
      recipe_id_user_id: {
        recipe_id: recipeId,
        user_id: userId,
      },
    },
  });
};

/**
   * Create a new review
   *
   * @param {number} recipeId - Recipe ID
   * @param {number} userId - User ID
   * @param {number} qualityRating - Quality rating (1-5) or null
   * @param {number} perceivedDifficulty - Perceived difficulty (1-3) or
  null
   * @param {string} commentText - Comment text or null
   * @returns {Promise<object>} Created review object
   */
const createReview = async (recipeId, userId, qualityRating, perceivedDifficulty, commentText) => {
  return prisma.reviews.create({
    data: {
      recipe_id: recipeId,
      user_id: userId,
      quality_rating: qualityRating,
      perceived_difficulty: perceivedDifficulty,
      comment_text: commentText,
    },
    include: {
      users: {
        select: { user_id: true, pseudonyme: true },
      },
    },
  });
};

export { findReviewById, createCommentReport, findUserReviewForRecipe, createReview };
