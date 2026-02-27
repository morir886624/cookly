// src/services/users.service.js
import {
  fetchAll,
  updateRole,
  findById,
  findUserFavorites,
  addFavoriteToUser,
  removeFavoriteFromUser,
  markedForDeletion,
  banUser,
  unbanUser,
  restoreAccount,
  updateProfile,
  updateAvatar,
} from '../repositories/users.repository.js';
import { findByIdWithPassword } from '../repositories/auth.repository.js';
import {
  ValidationError,
  NotFoundError,
  ForbiddenError,
  UnauthorizedError,
} from '../utils/errors.js';
import cloudinary from '../config/cloudinary.js';
import bcrypt from 'bcrypt';

/* ---------------------- USERS ---------------------- */

const findAllUsers = async () => {
  const users = await fetchAll();
  return users.map(
    ({
      user_id,
      is_active,
      created_at,
      updated_at,
      roles,
      banned_at,
      ban_until,
      ban_reason,
      marked_for_deletion_at,
      ...rest
    }) => ({
      id: user_id,
      role: roles.label,
      isActive: is_active,
      createdAt: created_at,
      updatedAt: updated_at,
      bannedAt: banned_at,
      banUntil: ban_until,
      banReason: ban_reason,
      isBanned: ban_until ? new Date(ban_until) > new Date() : false,
      markedForDeletionAt: marked_for_deletion_at,
      ...rest,
    })
  );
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

const restoreAccountService = async (userId) => {
  const user = await findById(userId);
  if (!user) {
    throw new NotFoundError('Utilisateur introuvable');
  }
  if (user.anonymized === false) {
    throw new ValidationError("Le compte n'est pas marqué pour suppression");
  }
  const deletionDate = new Date(user.marked_for_deletion_at);
  const thirtyDaysLater = new Date(deletionDate.getTime() + 30 * 24 * 60 * 60 * 1000);
  if (new Date() > thirtyDaysLater) {
    throw new ValidationError('Ce compte a été supprimé définitivement');
  }
  await restoreAccount(userId);
  // Returning email here for displaying in success message (restoreAccountHandler in user.controller)
  return { email: user.email };
};

/* -------------------- BAN/UNBAN ---------------------- */

/**
 * Ban a user (admin only action)
 * @param {number} userId - User ID to ban
 * @param {string} reason - Reason for ban (required)
 * @param {Date|string} until - Ban expiration date (required)
 * @returns {Promise<object>} Banned user info
 */
const banUserService = async (userId, reason, until) => {
  if (!reason || typeof reason !== 'string') {
    throw new ValidationError('Le motif du bannissement est requis');
  }
  if (!until) {
    throw new ValidationError('La date de fin de bannissement est requise');
  }

  const user = await findById(userId);
  if (!user) {
    throw new NotFoundError('Utilisateur introuvable');
  }

  if (user.roles.label === 'admin') {
    throw new ForbiddenError('Impossible de bannir un administrateur');
  }
  const banUtil = new Date(until);
  if (isNaN(banUtil.getTime())) {
    throw new ValidationError('Date de fin invalide');
  }

  const bannedUser = await banUser(userId, reason, banUtil);
  return {
    id: bannedUser.user_id,
    pseudonyme: bannedUser.pseudonyme,
    email: bannedUser.email,
    bannedAt: bannedUser.banned_at,
    banUntil: bannedUser.ban_until,
    banReason: bannedUser.ban_reason,
  };
};

/**
 * Remove ban from a user (admin only action)
 * @param {number} userId - User ID to unban
 * @returns {Promise<object>} Unbanned user info
 */
const unbanUserService = async (userId) => {
  // Check user exists
  const user = await findById(userId);
  if (!user) {
    throw new NotFoundError(`Utilisateur ${userId} introuvable`);
  }

  // Perform the unban
  const unbannedUser = await unbanUser(userId);

  return {
    id: unbannedUser.user_id,
    pseudonyme: unbannedUser.pseudonyme,
    email: unbannedUser.email,
  };
};

/* ---------------------- PROFILE UPDATE ---------------------- */

const updateUserProfileService = async (userId, data) => {
  if (!data.pseudonyme && !data.email) {
    throw new ValidationError('Au moins un champ à modifier est requis');
  }
  const user = await findById(userId);
  if (!user) throw new NotFoundError('Utilisateur introuvable');

  const updateData = {};
  if (data.pseudonyme) updateData.pseudonyme = data.pseudonyme;
  if (data.email) updateData.email = data.email;

  const updated = await updateProfile(userId, updateData);

  return {
    id: updated.user_id,
    pseudonyme: updated.pseudonyme,
    email: updated.email,
    avatarUrl: updated.avatar_url,
  };
};

const updateUserAvatarService = async (userId, file) => {
  if (!file) {
    throw new ValidationError('Aucun fichier fourni');
  }

  const user = await findById(userId);
  if (!user) throw new NotFoundError('Utilisateur introuvable');

  const uploadResult = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'cookly/avatars',
        public_id: `user_${userId}`,
        overwrite: true,
        transformation: [{ width: 300, height: 300, crop: 'fill', gravity: 'face' }],
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );

    stream.end(file.buffer);
  });
  const avatarUrl = uploadResult.secure_url;
  await updateAvatar(userId, avatarUrl);
  return { avatarUrl };
};

export {
  findAllUsers,
  updateUserRole,
  fetchUserFavorites,
  addFavorites,
  removeFavorites,
  deleteAccountService,
  restoreAccountService,
  banUserService,
  unbanUserService,
  updateUserProfileService,
  updateUserAvatarService,
};
