import {
  fetchPublishedRecipes,
  fetchRecipesByStatus,
  fetchRecipeById,
  submitRecipeReport,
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
export { getPublishedRecipes, getAllRecipes, getRecipeById, postRecipeReport };
