import { prisma } from '../config/database';

/**
 * Find a review by its ID
 *
 * @param {number} reviewId - Review ID
 * @returns {Promise<object|null>} Review object with user info or null
 */
const findReviewById = async (reviewId) => {
  return await prisma.reviews.findUnique({
    where: { reviews_id: reviewId },
    include: {
      users: {
        select: { user_id: true, pseudonyme: true },
      },
      recipes: {
        select: { recipe_id: true, title: true },
      },
    },
  });
};

/**
 * Create a comment report
 *
 * @param {number} reviewId - Review ID being reported
 * @param {number} reporterId - User ID of the reporter
 * @param {string} reason - Reason for the report
 * @param {string} details - Additional details
 * @returns {Promise<object>} Created report object
 */
const createCommentReport = async (reviewId, reporterId, reason, details) => {
  return await prisma.comment_reports.create({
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
  return await prisma.reviews.findUnique({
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
 * @param {number|null} qualityRating - Quality rating (1-5) or null
 * @param {number|null} perceivedDifficulty - Perceived difficulty (1-3) or null
 * @param {string|null} commentText - Comment text or null
 * @returns {Promise<object>} Created review object
 */
const createReview = async (recipeId, userId, qualityRating, perceivedDifficulty, commentText) => {
  return await prisma.reviews.create({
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
      recipes: {
        select: { recipe_id: true, title: true },
      },
    },
  });
};

/**
 * Update a review
 *
 * @param {number} reviewId - Review ID
 * @param {number|null} qualityRating - Quality rating (1-5)
 * @param {number|null} perceivedDifficulty - Difficulty rating (1-3)
 * @param {string|null} commentText - Comment text
 * @returns {Promise<object>} Updated review
 */
const updateReview = async (reviewId, qualityRating, perceivedDifficulty, commentText) => {
  return await prisma.reviews.update({
    where: { reviews_id: reviewId },
    data: {
      quality_rating: qualityRating,
      perceived_difficulty: perceivedDifficulty,
      comment_text: commentText,
    },
    include: {
      users: {
        select: { user_id: true, pseudonyme: true },
      },
      recipes: {
        select: { recipe_id: true, title: true },
      },
    },
  });
};

/**
 * Delete a review
 *
 * @param {number} reviewId - Review ID
 * @returns {Promise<void>}
 */
const deleteReview = async (reviewId) => {
  await prisma.reviews.delete({
    where: { reviews_id: reviewId },
  });
};

export {
  findReviewById,
  createCommentReport,
  findUserReviewForRecipe,
  createReview,
  updateReview,
  deleteReview,
};
