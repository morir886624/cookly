// src/services/users.service.js
import {
  fetchAll,
  updateRole,
  findById,
  findUserFavorites,
  addFavoriteToUser,
  removeFavoriteFromUser,
  markedForDeletion,
} from '../repositories/users.repository.js';
import { findByIdWithPassword } from '../repositories/auth.repository.js';
import {
  ValidationError,
  NotFoundError,
  ForbiddenError,
  UnauthorizedError,
} from '../utils/errors.js';
import bcrypt from 'bcrypt';
/* ---------------------- USERS ---------------------- */

const findAllUsers = async () => {
  const users = await fetchAll();
  return users.map(({ user_id, is_active, created_at, updated_at, roles, ...rest }) => ({
    id: user_id,
    role: roles.label,
    isActive: is_active,
    createdAt: created_at,
    updatedAt: updated_at,
    ...rest,
  }));
};

const updateUserRole = async (userId, newRoleLabel) => {
  if (!newRoleLabel || typeof newRoleLabel !== 'string') {
    throw new ValidationError('Le rôle doit être fourni');
  }

  const currentUser = await findById(userId);
  if (!currentUser) throw new NotFoundError(`Utilisateur ${userId} introuvable`);

  const currentRole = currentUser.roles.label;

  if (currentRole === 'admin') {
    throw new ForbiddenError("Impossible de modifier le rôle d'un admin");
  }

  const validTransitions = {
    user: ['moderator'],
    moderator: ['user'],
  };

  if (!validTransitions[currentRole]?.includes(newRoleLabel)) {
    throw new ValidationError(`Transition de ${currentRole} vers ${newRoleLabel} non autorisée`);
  }

  const updatedUser = await updateRole(userId, newRoleLabel);

  return {
    id: updatedUser.user_id,
    name: updatedUser.name,
    email: updatedUser.email,
    pseudonyme: updatedUser.pseudonyme,
    role: updatedUser.roles.label,
    updatedAt: updatedUser.updated_at,
  };
};

/* ---------------------- FAVORITES ---------------------- */

// Transform DB recipe → API camelCase
const transformFavoriteRecipe = (dbRecipe) => {
  const difficulty =
    dbRecipe.review_count >= 30 ? dbRecipe.average_difficulty : dbRecipe.declared_difficulty;
  return {
    id: dbRecipe.recipe_id,
    title: dbRecipe.title,
    photoUrl: dbRecipe.photo_url,
    difficulty,
    averageQuality: dbRecipe.average_quality,
    reviewCount: dbRecipe.review_count,
    createdAt: dbRecipe.created_at,
  };
};

// GET /users/:id/favorites
const fetchUserFavorites = async (userId) => {
  const dbRows = await findUserFavorites(userId);

  return dbRows.map((row) => transformFavoriteRecipe(row));
};

// POST /users/:id/favorites
const addFavorites = async (userId, recipeId) => {
  if (!recipeId) throw new ValidationError('recipeId requis');

  await addFavoriteToUser(userId, recipeId);

  return { message: 'Recette ajoutée aux favoris' };
};

// DELETE /users/:id/favorites/:recipeId
const removeFavorites = async (userId, recipeId) => {
  if (!recipeId) throw new ValidationError('recipeId requis');

  await removeFavoriteFromUser(userId, recipeId);
};

/* ---------------------- ACCOUNT DELETION ---------------------- */

const deleteAccountService = async (userId, confirmPassword) => {
  if (!confirmPassword) throw new ValidationError('Mot de passe requis');

  const user = await findByIdWithPassword(userId);
  if (!user) throw new NotFoundError('Utilisateur introuvable');

  if (user.roles.label === 'admin')
    throw new ValidationError('Vous êtes admin, impossible de supprimer le compte');

  const isValid = await bcrypt.compare(confirmPassword, user.password_hash);
  if (!isValid) throw new UnauthorizedError('Mot de passe incorrect');

  await markedForDeletion(userId);
};

export {
  findAllUsers,
  updateUserRole,
  fetchUserFavorites,
  addFavorites,
  removeFavorites,
  deleteAccountService,
};
