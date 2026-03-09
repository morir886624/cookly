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
  updatePendingEmail,
  exportUserData,
  updatePassword,
} from '../repositories/users.repository.js';
import {
  findByIdWithPassword,
  updateEmailVerificationToken,
} from '../repositories/auth.repository.js';
import {
  ValidationError,
  NotFoundError,
  ForbiddenError,
  UnauthorizedError,
} from '../utils/errors.js';
import { generateEmailVerificationToken } from '../utils/jwt.js';
import cloudinary from '../config/cloudinary.js';
import bcrypt from 'bcrypt';
import JSZip from 'jszip';
import { DateTime } from 'luxon';
import { snakeToCamel } from '../utils/formatKeys.js';
import { sendEmailChangeVerification } from './mail.service.js';

/* ---------------------- USERS ---------------------- */

const findAllUsers = async () => {
  const users = await fetchAll();
  return snakeToCamel(users).map(({ Count, ...u }) => ({
    ...u,
    recipesCreated: Count?.recipes ?? 0,
    reviewsWritten: Count?.reviews ?? 0,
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

  let emailChangeRequested = false;

  if (data.email && data.email !== user.email) {
    emailChangeRequested = true;
    await updatePendingEmail(userId, data.email);

    const token = generateEmailVerificationToken(userId, data.email);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await updateEmailVerificationToken(userId, token, expiresAt);

    await sendEmailChangeVerification(data.email, token);
  }

  let updated = user;
  if (Object.keys(updateData).length > 0) {
    updated = await updateProfile(userId, updateData);
  }

  return {
    id: updated.user_id,
    pseudonyme: updated.pseudonyme,
    email: updated.email,
    avatarUrl: updated.avatar_url,
    emailChangeRequested,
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

/* ---------------------- GDPR EXPORT ---------------------- */

const exportUserDataService = async (userId) => {
  const raw = await exportUserData(userId);
  if (!raw) throw new NotFoundError(`Utilisateur ${userId} introuvable`);

  const data = snakeToCamel(raw);
  const zip = new JSZip();
  const date = DateTime.now().toISODate();

  zip.file(
    'profil.json',
    JSON.stringify(
      {
        userId: data.userId,
        name: data.name,
        surname: data.surname,
        pseudonyme: data.pseudonyme,
        email: data.email,
        pendingEmail: data.pendingEmail ?? null,
        avatarUrl: data.avatarUrl ?? null,
        role: data.roles?.label ?? null,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
        isActive: data.isActive,
        emailVerified: data.emailVerified,
      },
      null,
      2
    )
  );
  zip.file('recettes.json', JSON.stringify(data.recipes ?? [], null, 2));
  zip.file('avis.json', JSON.stringify(data.reviews ?? [], null, 2));
  zip.file('listes-de-courses.json', JSON.stringify(data.shoppingLists ?? [], null, 2));
  zip.file('liste-active.json', JSON.stringify(data.activeShoppingLists ?? null, null, 2));
  zip.file(
    'favoris.json',
    JSON.stringify(
      (data.userFavorites ?? []).map((f) => ({ recipeId: f.recipeId, title: f.recipes?.title })),
      null,
      2
    )
  );
  zip.file('preferences.json', JSON.stringify(data.userPreferences ?? {}, null, 2));
  zip.file('notifications.json', JSON.stringify(data.notifications ?? [], null, 2));

  const buffer = await zip.generateAsync({ type: 'nodebuffer' });
  return { buffer, date };
};

const updatePasswordService = async (userId, { oldPassword, newPassword }, requestingUser) => {
  if (requestingUser.userId !== userId) throw new ForbiddenError('Accès refusé');

  const user = await findByIdWithPassword(userId);
  if (!user) {
    throw new NotFoundError(`Utilisateur ${userId} introuvable`);
  }

  const isValid = await bcrypt.compare(oldPassword, user.password_hash);
  if (!isValid) throw new UnauthorizedError('Mot de passe actuel incorrect');

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await updatePassword(userId, hashedPassword);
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
  exportUserDataService,
  updatePasswordService,
};
