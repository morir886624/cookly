import { findHiddenReasonForRecipe } from '../repositories/reports.repository.js';
import {
  fetchPublishedRecipes,
  fetchRecipesByStatus,
  fetchRecipeById,
  fetchReviewsByRecipeId,
  submitRecipeReport,
  updateRecipeStatus,
  submitReview,
  updateRecipeBadge,
  submitRecipe,
  editRecipe,
  uploadRecipePhotoService,
  validateRecipeRefs,
  softDeleteRecipeService,
  fetchRecipeByIdForEdit,
} from '../services/recipes.service.js';
import { ForbiddenError, ValidationError } from '../utils/errors.js';

// Constantes pour la validation
const VALID_STATUSES = ['pending', 'published', 'hidden', 'draft'];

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

  const invalidStatuses = statuses.filter((s) => !VALID_STATUSES.includes(s));
  if (invalidStatuses.length > 0) {
    throw new ValidationError(
      `Statuts invalides: ${invalidStatuses.join(', ')}. ` +
        `Valeurs autorisées: ${VALID_STATUSES.join(', ')}`
    );
  }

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
  const recipeId = Number(req.params.id);

  if (!Number.isFinite(recipeId) || recipeId <= 0) {
    throw new ValidationError('ID de recette invalide');
  }

  const recipe = await fetchRecipeById(recipeId);

  if (recipe.status !== 'published') {
    if (!req.user) {
      throw new ForbiddenError('Accès refusé à cette recette');
    }

    const isOwner = req.user.userId === recipe.author.id;
    const isModerator = req.user.role === 'moderator';
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isModerator && !isAdmin) {
      throw new ForbiddenError('Accès refusé à cette recette');
    }
  }

  let moderationReasons = [];
  if (recipe.status === 'hidden') {
    moderationReasons = await findHiddenReasonForRecipe(recipeId);
  }
  res.status(200).json({ ...recipe, moderationReasons });
};

const getRecipeByIdForEdit = async (req, res) => {
  const recipeId = Number(req.params.id);

  if (!Number.isFinite(recipeId) || recipeId <= 0) {
    throw new ValidationError('ID de recette invalide');
  }

  const recipe = await fetchRecipeByIdForEdit(recipeId, req.user);
  res.status(200).json(recipe);
};

/**
 * GET /api/recipes/:id/reviews
 * Get all reviews for a recipe with aggregates
 *
 * Response:
 * 200: {
 *   reviews: [...],
 *   total: number,
 *   averageQuality: number,
 *   averageDifficulty: number
 * }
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
  const { reason, details, authorId } = req.body;

  if (!Number.isFinite(recipeId) || recipeId <= 0) {
    throw new ValidationError('ID de recette invalide');
  }

  if (!reason) {
    throw new ValidationError('Le motif du signalement est requis');
  }

  if (!authorId || typeof authorId !== 'number') {
    throw new ValidationError("L'ID de l'auteur du commentaire est requis");
  }

  const result = await submitRecipeReport(recipeId, req.user, reason, details, authorId);

  res.status(201).json(result);
};

const updateRecipeStatusHandler = async (req, res) => {
  const recipeId = Number(req.params.id); //

  if (!Number.isFinite(recipeId) || recipeId <= 0) {
    throw new ValidationError('ID de recette invalide');
  }

  const { status } = req.body;

  if (!status) {
    throw new ValidationError('Le champ "status" est obligatoire');
  }

  //  Validation du statut
  if (!VALID_STATUSES.includes(status)) {
    throw new ValidationError(`Statut invalide. Valeurs autorisées: ${VALID_STATUSES.join(', ')}`);
  }

  const updatedRecipe = await updateRecipeStatus(recipeId, status);

  return res.status(200).json({
    message: 'Recette modifiée',
    recipe: updatedRecipe,
  });
};

const postRecipe = async (req, res) => {
  const user = req.user;
  const {
    title,
    preparationTime,
    cookingTime,
    defaultServings,
    description,
    photoUrl,
    declaredDifficulty,
    statusId,
    tagIds,
    ingredients,
    steps,
  } = req.body;
  const result = await submitRecipe({
    title,
    preparationTime,
    cookingTime,
    defaultServings,
    description,
    photoUrl,
    declaredDifficulty,
    user,
    statusId,
    tagIds,
    ingredients,
    steps,
  });
  res.status(201).json(result);
};

const updateRecipeHandler = async (req, res) => {
  const recipeId = Number(req.params.id);

  if (!Number.isFinite(recipeId) || recipeId <= 0) {
    throw new ValidationError('ID de recette invalide');
  }

  const {
    title,
    preparationTime,
    cookingTime,
    defaultServings,
    description,
    photoUrl,
    declaredDifficulty,
    statusId,
    tagIds,
    ingredients,
    steps,
  } = req.body;

  const result = await editRecipe(recipeId, {
    title,
    preparationTime,
    cookingTime,
    defaultServings,
    description,
    photoUrl,
    declaredDifficulty,
    user: req.user,
    statusId,
    tagIds,
    ingredients,
    steps,
  });

  return res.status(200).json(result);
};

const uploadPhotoHandler = async (req, res) => {
  if (!req.file) throw new ValidationError('Aucun fichier reçu');
  const result = await uploadRecipePhotoService(req.file);
  return res.status(200).json(result);
};

const postReview = async (req, res) => {
  const recipeId = Number(req.params.id);
  const userId = req.user.userId;
  const { qualityRating, perceivedDifficulty, comment } = req.body;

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

  if (!qualityRating && !perceivedDifficulty && !comment) {
    throw new ValidationError('Au moins une note ou un commentaire est requis');
  }

  const result = await submitReview(recipeId, userId, qualityRating, perceivedDifficulty, comment);

  res.status(201).json(result);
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

const validateRefsHandler = async (req, res) => {
  const refs = req.body;

  if (!Array.isArray(refs || refs.length === 0)) {
    throw new ValidationError('Un tableau de références est requis');
  }

  const result = await validateRecipeRefs(refs);
  res.status(200).json(result);
};

const softDeleteRecipeController = async (req, res) => {
  const recipeId = Number(req.params.id);
  const requestingUser = req.user;
  await softDeleteRecipeService(recipeId, requestingUser);
  return res.sendStatus(204);
};

export {
  getPublishedRecipes,
  getAllRecipes,
  getRecipeById,
  getRecipeByIdForEdit,
  updateRecipeStatusHandler,
  getReviewsByRecipeId,
  postRecipeReport,
  postReview,
  updateRecipeBadgeHandler,
  postRecipe,
  updateRecipeHandler,
  uploadPhotoHandler,
  validateRefsHandler,
  softDeleteRecipeController,
};
