import {
  findPublishedRecipes,
  findRecipesByStatus,
  findRecipeById,
  createRecipeReport,
  findReviewsByRecipeId,
  updateStatus,
  updateBadge,
} from '../repositories/recipes.repository.js';
import { findUserReviewForRecipe, createReview } from '../repositories/reviews.repository.js';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../utils/errors.js';
import { getAuthorName } from '../utils/userDisplay.js';

/**
 * Fetch all recipes and transform to API format
 * - Converts snake_case DB fields to camelCase
 * - Extracts tags from nested relation
 * - Calculates average ratings from reviews
 * - Transforms author object
 *
 * TODO: Add isFavorite check when user auth is implemented
 */
const fetchPublishedRecipes = async () => {
  const recipes = await findPublishedRecipes();
  if (!recipes) {
    throw new NotFoundError('Aucune recette trouvée');
  }
  return recipes.map((recipe) => {
    const difficulty =
      recipe.review_count >= 30 ? recipe.average_difficulty : recipe.declared_difficulty;
    return {
      id: recipe.recipe_id,
      title: recipe.title,
      description: recipe.description,
      prepTime: recipe.preparation_time,
      cookTime: recipe.cooking_time,
      defaultServings: recipe.default_servings,
      photoUrl: recipe.photo_url,
      isOfficial: recipe.is_official,
      isSponsored: recipe.is_sponsored,
      difficulty,
      averageQuality: recipe.average_quality,
      reviewCount: recipe.review_count,
      tagIds: recipe.recipe_tags.map((rt) => rt.tag_id),
      author: {
        id: recipe.users.user_id,
        pseudonyme: getAuthorName(recipe.users),
      },
      createdAt: recipe.created_at,
      // TODO: isFavorite: false, // Will be true/false based on logged-in user + user_favorites join}
    };
  });
};

// TODO: add for admin / moderation / draft auth check
const fetchRecipesByStatus = async (statuses) => {
  const recipes = await findRecipesByStatus(statuses);
  if (!recipes) {
    throw new NotFoundError('Aucune recette trouvée');
  }
  return recipes.map((recipe) => {
    const difficulty =
      recipe.review_count >= 30 ? recipe.average_difficulty : recipe.declared_difficulty;
    return {
      id: recipe.recipe_id,
      title: recipe.title,
      description: recipe.description,
      prepTime: recipe.preparation_time,
      cookTime: recipe.cooking_time,
      defaultServings: recipe.default_servings,
      photoUrl: recipe.photo_url,
      isOfficial: recipe.is_official,
      isSponsored: recipe.is_sponsored,
      status: recipe.status.label,
      difficulty,
      averageQuality: recipe.average_quality,
      reviewCount: recipe.review_count,
      tagIds: recipe.recipe_tags.map((rt) => rt.tag_id),
      author: {
        id: recipe.users.user_id,
        pseudonyme: getAuthorName(recipe.users),
      },
      createdAt: recipe.created_at,
    };
  });
};

const fetchRecipeById = async (recipeId) => {
  const recipe = await findRecipeById(recipeId);
  if (!recipe) {
    throw new NotFoundError("Cette recette n'existe pas");
  }
  const difficulty =
    recipe.review_count >= 30 ? recipe.average_difficulty : recipe.declared_difficulty;
  return {
    id: recipe.recipe_id,
    title: recipe.title,
    description: recipe.description,
    prepTime: recipe.preparation_time,
    cookTime: recipe.cooking_time,
    defaultServings: recipe.default_servings,
    photoUrl: recipe.photo_url,
    isOfficial: recipe.is_official,
    isSponsored: recipe.is_sponsored,
    status: recipe.status.label,
    difficulty,
    averageQuality: recipe.average_quality,
    reviewCount: recipe.review_count,
    tagIds: recipe.recipe_tags.map((rt) => rt.tag_id),
    author: {
      id: recipe.users.user_id,
      pseudonyme: getAuthorName(recipe.users),
    },
    createdAt: recipe.created_at,
    steps: recipe.steps,
    ingredients: recipe.recipe_ingredients.map((ri) => ({
      id: ri.ingredient_id,
      name: ri.ingredients.name,
      quantity: ri.quantity,
      unit: ri.ingredient_units.units.label,
      categoryId: ri.ingredients.category_id,
    })),
  };
};

const updateRecipeStatus = async (recipeId, newStatusLabel) => {
  if (!newStatusLabel || typeof newStatusLabel !== 'string') {
    throw new ValidationError('Le status doit être fourni');
  }
  const currentRecipe = await findRecipeById(recipeId);
  if (!currentRecipe) {
    throw new NotFoundError("Cette recette n'existe pas");
  }

  const updateRecipe = await updateStatus(recipeId, newStatusLabel);

  return {
    id: currentRecipe.recipe_id,
    title: currentRecipe.title,
    description: currentRecipe.description,
    prepTime: currentRecipe.preparation_time,
    cookTime: currentRecipe.cooking_time,
    defaultServings: currentRecipe.default_servings,
    photoUrl: currentRecipe.photo_url,
    isOfficial: currentRecipe.is_official,
    isSponsored: currentRecipe.is_sponsored,
    status: updateRecipe.status.label,
    difficulty: currentRecipe.difficulty,
    averageQuality: currentRecipe.average_quality,
    reviewCount: currentRecipe.review_count,
    tagIds: currentRecipe.recipe_tags.map((rt) => rt.tag_id),
    author: {
      id: currentRecipe.users.user_id,
      pseudonyme: getAuthorName(currentRecipe.users),
    },
    createdAt: currentRecipe.created_at,
    steps: currentRecipe.steps,
    ingredients: currentRecipe.recipe_ingredients.map((ri) => ({
      id: ri.ingredient_id,
      name: ri.ingredients.name,
      quantity: ri.quantity,
      unit: ri.ingredient_units.units.label,
      categoryId: ri.ingredients.category_id,
    })),
  };
};

/**
 * Fetch all reviews for a recipe
 * @param {number} recipeId - Recipe ID
 * @returns {Promise<object>} { reviews: array, total: number }
 */
const fetchReviewsByRecipeId = async (recipeId) => {
  const reviews = await findReviewsByRecipeId(recipeId);

  const transformed = reviews.map((review) => ({
    id: review.reviews_id,
    qualityRating: review.quality_rating,
    perceivedDifficulty: review.perceived_difficulty,
    comment: review.comment_text,
    author: {
      authorId: review.users.user_id,
      pseudonyme: getAuthorName(review.users),
    },
    createdAt: review.created_at,
    updatedAt: review.updated_at,
    isEdited: review.is_edited,
  }));

  return {
    reviews: transformed,
    total: reviews.length,
  };
};

const submitRecipeReport = async (recipeId, userId, reason, details, authorId) => {
  const report = await createRecipeReport(recipeId, userId, reason, details, authorId);

  return {
    reportId: `${report.recipe_id}-${report.user_id}`,
    message: 'Signalement envoyé avec succès',
  };
};

/**
 * Submit a review for a recipe
 *
 * @param {number} recipeId - Recipe ID
 * @param {number} userId - User ID (from auth token)
 * @param {number} qualityRating - Quality rating (1-5) or null
 * @param {number} perceivedDifficulty - Perceived difficulty (1-3) or null
 * @param {string} commentText - Comment text or null
 * @returns {Promise<object>} { reviewId, message }
 */
const submitReview = async (recipeId, userId, qualityRating, perceivedDifficulty, commentText) => {
  console.log(commentText);
  if (!qualityRating && !perceivedDifficulty && !commentText) {
    throw new ValidationError('Au moins un champ est requis');
  }

  const recipe = await findRecipeById(recipeId);
  if (!recipe) {
    throw new NotFoundError("Cette recette n'existe pas");
  }

  const existingReview = await findUserReviewForRecipe(userId, recipeId);
  if (existingReview) {
    throw new ConflictError('Vous avez déjà posté un avis sur cette recette');
  }

  const review = await createReview(
    recipeId,
    userId,
    qualityRating,
    perceivedDifficulty,
    commentText
  );
  return {
    reviewId: review.reviews_id,
    qualityRating: review.quality_rating,
    perceivedDifficulty: review.perceived_difficulty,
    comment: review.comment_text,
    createdAt: review.created_at,
    author: {
      id: review.users.user_id,
      pseudonyme: getAuthorName(review.users),
    },
    message: 'Avis créé avec succès',
  };
};

const VALID_BADGES = ['sponsored', 'official'];
const updateRecipeBadge = async (recipeId, badge) => {
  if (!VALID_BADGES.includes(badge)) {
    throw new ValidationError('Le badge doit être "sponsored" ou  "official"');
  }
  if (badge === 'official') {
    throw new ForbiddenError(
      "Le badge officiel est attribué automatiquement aux recettes d'administrateur"
    );
  }
  const recipe = await findRecipeById(recipeId);
  if (!recipe) {
    throw new NotFoundError('Recette introuvable');
  }

  const updated = await updateBadge(recipeId, { is_sponsored: !recipe.is_sponsored });
  return {
    id: recipe.recipe_id,
    title: recipe.title,
    isSponsored: updated.is_sponsored,
    isOfficial: updated.is_official,
  };
};

export {
  fetchPublishedRecipes,
  fetchRecipesByStatus,
  fetchRecipeById,
  fetchReviewsByRecipeId,
  submitRecipeReport,
  updateRecipeStatus,
  submitReview,
  updateRecipeBadge,
};
