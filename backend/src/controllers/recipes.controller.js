import {
  fetchPublishedRecipes,
  fetchRecipesByStatus,
  fetchRecipeById,
  fetchReviewsByRecipeId,
  submitRecipeReport,
  updateRecipeStatus,
  submitReview,
  updateRecipeBadge,
} from '../services/recipes.service.js';
import { ForbiddenError, ValidationError } from '../utils/errors.js';

/**
 * GET /api/recipes
 * List published recipes
 *
 * Responses:
 * 200: { recipes: [...], total: number }
 * 500: Server error
 */
const getPublishedRecipes = async (req, res) => {
  const recipes = await fetchPublishedRecipes();
  res.status(200).json({ recipes, total: recipes.length });
};

/**
 * GET /api/recipes/all?status=pending,published,hidden,draft
 * Get recipes filtered by status (admin/moderator use)
 *
 * Query params:
 * - status: comma-separated statuses (e.g., ?status=pending,hidden)
 *
 * Responses:
 * 200: { recipes: [...], total: number }
 * 400: Invalid status values
 * 500: Server error
 */
const getAllRecipes = async (req, res) => {
  const { status } = req.query;
  if (!status) {
    throw new ValidationError('Paramètre status requis');
  }
  const statuses = status.split(',').map((s) => s.trim());

  const recipes = await fetchRecipesByStatus(statuses);
  res.status(200).json({ recipes, total: recipes.length });
};

/**
 * GET /api/recipes/:id
 * Get a single recipe with full details
 *
 * Responses:
 * 200: { recipeId, title, description, ... ingredients, steps }
 * 404: Recipe not found
 * 403: Forbidden (draft/hidden/pending - auth required)
 * 500: Server error
 */
const getRecipeById = async (req, res) => {
  const { id } = req.params;
  const recipe = await fetchRecipeById(id);

  // TODO: check auth to allow owner/admin/modo to see different states
  if (recipe.status && recipe.status !== 'published') {
    throw new ForbiddenError('Accès refusé à cette recette');
  }

  res.status(200).json(recipe);
};

/**
   * GET /api/recipes/:id/reviews
   * Get all reviews for a recipe with aggregates
   *
   * Response:
   * 200: { reviews: [...], total: number, averageQuality: number,
  averageDifficulty: number }
   * 404: Recipe not found
   * 500: Server error
   */
const getReviewsByRecipeId = async (req, res) => {
  const recipeId = Number(req.params.id);

  if (!Number.isFinite(recipeId) || recipeId <= 0) {
    throw new ValidationError('ID de recette invalide');
  }

  const result = await fetchReviewsByRecipeId(recipeId);

  res.status(200).json(result);
};

const postRecipeReport = async (req, res) => {
  const recipeId = Number(req.params.id);
  const userId = req.user.user_id;
  const { reason, details, authorId } = req.body;

  if (!reason) {
    throw new ValidationError('Le motif du signalemnt est requis');
  }

  if (!authorId || typeof authorId !== 'number') {
    throw new ValidationError("L'ID de l'auteur du commentaire est requis");
  }

  const result = await submitRecipeReport(recipeId, userId, reason, details, authorId);

  res.status(201).json(result);
};
const updateRecipeStatusHandler = async (req, res) => {
  // Validate recipeId
  const recipeId = parseInt(req.params.id);
  if (isNaN(recipeId)) {
    throw new ValidationError('ID recette invalide');
  }

  const { status } = req.body;
  if (!status) {
    throw new ValidationError('Le champ "status" est obligatoire');
  }

  const updateRecipe = await updateRecipeStatus(recipeId, status);

  return res.status(200).json({
    message: 'Recette modifié',
    recipe: updateRecipe,
  });
};

/**
 * POST /api/recipes/:id/reviews
 * Submit a review for a recipe
 *
 * Request:
 * - params: id (recipe ID)
 * - body: { qualityRating?, perceivedDifficulty?, comment? }
 * - auth: Bearer token (extracts userId)
 *
 * Response:
 * 201: { reviewId, message }
 * 400: Validation error
 * 401: Unauthorized
 * 404: Recipe not found
 * 409: Duplicate review
 */
const postReview = async (req, res) => {
  const recipeId = Number(req.params.id);
  const userId = req.user.user_id;
  const { qualityRating, perceivedDifficulty, comment } = req.body;
  console.log(comment);
  // Validate recipe ID
  if (!Number.isFinite(recipeId) || recipeId <= 0) {
    throw new ValidationError('ID de recette invalide');
  }

  // Validate rating ranges if provided
  if (qualityRating !== undefined && qualityRating !== null) {
    if (!Number.isFinite(qualityRating) || qualityRating < 1 || qualityRating > 5) {
      throw new ValidationError('La note de qualité doit être entre 1 et 5');
    }
  }

  if (perceivedDifficulty !== undefined && perceivedDifficulty !== null) {
    if (
      !Number.isFinite(perceivedDifficulty) ||
      perceivedDifficulty < 1 ||
      perceivedDifficulty > 3
    ) {
      throw new ValidationError('La note de difficulté doit être entre 1 et 3');
    }
  }
  const result = await submitReview(recipeId, userId, qualityRating, perceivedDifficulty, comment);
  res.status(200).json(result);
};

const updateRecipeBadgeHandler = async (req, res) => {
  const recipeId = parseInt(req.params.id);
  if (isNaN(recipeId)) {
    throw new ValidationError('ID recette invalide');
  }

  const { badge } = req.body;
  if (!badge) {
    throw new ValidationError('Le champ "badge" est obligatoire');
  }

  const result = await updateRecipeBadge(recipeId, badge);
  return res.status(200).json({
    message: result.isSponsored ? 'Badge sponsorisé attribué' : 'Badge sponsorisé retiré',
    recipe: result,
  });
};

export {
  getPublishedRecipes,
  getAllRecipes,
  getRecipeById,
  updateRecipeStatusHandler,
  getReviewsByRecipeId,
  postRecipeReport,
  postReview,
  updateRecipeBadgeHandler,
};
