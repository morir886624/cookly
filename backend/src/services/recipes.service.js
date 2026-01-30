import {
  findPublishedRecipes,
  findRecipesByStatus,
  findRecipeById,
  createRecipeReport,
  findReviewsByRecipeId,
} from '../repositories/recipes.repository.js';
import { NotFoundError } from '../utils/errors.js';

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
        pseudonyme: recipe.users.pseudonyme,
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
        pseudonyme: recipe.users.pseudonyme,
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
      pseudonyme: recipe.users.pseudonyme,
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
      pseudonyme: review.users.pseudonyme,
      name: review.users.name,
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

export {
  fetchPublishedRecipes,
  fetchRecipesByStatus,
  fetchRecipeById,
  fetchReviewsByRecipeId,
  submitRecipeReport,
};
