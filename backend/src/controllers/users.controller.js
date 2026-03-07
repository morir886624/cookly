import {
  findAllUsers,
  updateUserRole,
  deleteAccountService,
  banUserService,
  unbanUserService,
  restoreAccountService,
  updateUserProfileService,
  updateUserAvatarService,
} from '../services/users.service.js';
import { ForbiddenError, ValidationError } from '../utils/errors.js';

import { fetchUserFavorites, addFavorites, removeFavorites } from '../services/users.service.js';

import { fetchMyRecipes } from '../services/recipes.service.js';
import { updateDefaultServings } from '../repositories/users.repository.js';
/**
 * GET /api/admin/users
 * List all users (admin only)
 * @todo Make sure route is protected
 */
const getAllUsers = async (req, res) => {
  const users = await findAllUsers();
  res.status(200).json({ users, total: users.length });
};

/**
 * PATCH /api/users/:id/role
 * Update user role (admin only)
 *
 * Request body: { role: string } - Role label (user, moderator)
 * @todo Make sure route is protected
 */
const updateUserRoleHandler = async (req, res) => {
  // Validate userId
  const userId = parseInt(req.params.id);
  if (isNaN(userId)) {
    throw new ValidationError('ID utilisateur invalide');
  }
  // Validate request body
  const { role } = req.body;
  if (!role) {
    throw new ValidationError('Le champ "rôle" est obligatoire');
  }

  const updatedUser = await updateUserRole(userId, role);

  return res.status(200).json({
    message: 'Rôle modifié',
    user: updatedUser,
  });
};

/**
 * GET /users/:id/favorites
 */
const getFavorites = async (req, res) => {
  const { id } = req.params;

  // Vérification des paramètres
  if (!id || isNaN(id)) {
    throw new ValidationError('ID utilisateur invalide');
  }

  // Appel du service
  const favorites = await fetchUserFavorites(Number(id));

  // Retour des données
  res.status(200).json({ recipes: favorites });
};

/**
 * POST /users/:id/favorites
 */
const addFavorite = async (req, res) => {
  const { id } = req.params;
  const { recipeId } = req.body;

  if (!recipeId || isNaN(recipeId)) {
    throw new ValidationError('recipeId requis et doit être un nombre');
  }

  // Appel du service
  const result = await addFavorites(Number(id), Number(recipeId));

  // Retourne la réponse
  res.status(201).json(result);
};

/**
 * DELETE /users/:id/favorites/:recipeId
 * Supprime une recette des favoris de l'utilisateur
 */
const removeFavorite = async (req, res) => {
  const { id, recipeId } = req.params;

  if (!recipeId || isNaN(recipeId)) {
    throw new ValidationError('recipeId requis et doit être un nombre');
  }

  // Appel du service
  await removeFavorites(Number(id), Number(recipeId));

  // Réponse vide (204)
  res.sendStatus(204);
};

/* ---------------------- ACCOUNT DELETION ---------------------- */

const deleteAccount = async (req, res) => {
  const userId = parseInt(req.params.id);

  if (req.user.userId !== userId && req.user.role !== 'admin')
    throw new ForbiddenError('Vous ne pouvez supprimer que votre propre compte');
  const { confirmPassword } = req.body;
  await deleteAccountService(userId, confirmPassword);

  res.sendStatus(204);
};

const restoreAccountHandler = async (req, res) => {
  const userId = parseInt(req.params.id);

  const data = await restoreAccountService(userId);
  res.status(200).json({ message: `Compte de ${data.email} restauré` });
};

/* ---------------------- BAN/UNBAN ---------------------- */

/**
 * PATCH /api/users/:id/ban
 * Ban a user (admin only)
 * Request body: { reason: string, until: string (ISO date) }
 */
const banUserHandler = async (req, res) => {
  const userId = parseInt(req.params.id);
  if (isNaN(userId)) {
    throw new ValidationError('ID utilisateur invalide');
  }

  const { reason, until } = req.body;
  const result = await banUserService(userId, reason, until);

  return res.status(200).json({
    message: 'Utilisateur banni',
    user: result,
  });
};

/**
 * PATCH /api/users/:id/unban
 * Remove ban from a user (admin only - enforced by middleware)
 */
const unbanUserHandler = async (req, res) => {
  const userId = parseInt(req.params.id);
  if (isNaN(userId)) {
    throw new ValidationError('ID utilisateur invalide');
  }

  const result = await unbanUserService(userId);

  return res.status(200).json({
    message: 'Utilisateur rétabli',
    user: result,
  });
};

/**
 * GET /api/users/recipes?status=draft,published,draft,hidden
 * Fetch all recipes created by the authenticated user
 */
const getMyRecipes = async (req, res) => {
  const user = req.user;
  if (!user) {
    throw new ForbiddenError('Authentification requise');
  }

  const statusQuery = req.query.status; // e.g., "draft,published"

  // Call service to handle business logic and filtering
  const recipes = await fetchMyRecipes(user, statusQuery);

  res.status(200).json({ recipes, total: recipes.length });
};

/* ---------------------- PROFILE UPDATE ---------------------- */

/**
 * PATCH /api/users/:id
 * Update user profile (pseudonyme, email)
 * @todo Use email verification like for account creation
 */
const updateProfileHandler = async (req, res) => {
  const userId = parseInt(req.params.id);
  if (isNaN(userId)) {
    throw new ValidationError('ID utilisateur invalide');
  }
  if (req.user.userId !== userId && req.user.role !== 'admin') {
    throw new ForbiddenError('Vous ne pouvez que modifier votre propre profil');
  }

  const { pseudonyme, email } = req.body;
  const result = await updateUserProfileService(userId, { pseudonyme, email });

  res.status(200).json({
    message: 'Profil mis à jour',
    user: result,
  });
};

/**
 * PUT /api/users/:id/avatar
 * Upload user avatar (Multer parses the file before this runs)
 */
const uploadUserAvatarHandler = async (req, res) => {
  const userId = parseInt(req.params.id);
  if (isNaN(userId)) {
    throw new ValidationError('ID utilisateur invalide');
  }
  if (req.user.userId !== userId && req.user.role !== 'admin') {
    throw new ForbiddenError('Vous ne pouvez que modifier votre propre profil');
  }

  const result = await updateUserAvatarService(userId, req.file);
  return res.status(200).json({
    message: 'Photo de profil modifiée.',
    ...result,
  });
};

const updatePrefencesHandler = async (req, res) => {
  const userId = Number(req.params.id);
  if (req.user.userId !== userId && req.user.role !== 'admin') {
    throw new ForbiddenError('Accès refusé');
  }

  const { defaultServings } = req.body;
  if (!Number.isInteger(defaultServings) || defaultServings < 1) {
    throw new ValidationError('Nombre de portions invalide');
  }

  await updateDefaultServings(userId, defaultServings);
  res.status(200).json({ message: 'Préférences mises à jour' });
};

export {
  getAllUsers,
  updateUserRoleHandler,
  getFavorites,
  addFavorite,
  removeFavorite,
  deleteAccount,
  restoreAccountHandler,
  unbanUserHandler,
  banUserHandler,
  getMyRecipes,
  updateProfileHandler,
  uploadUserAvatarHandler,
  updatePrefencesHandler,
};
