import { prisma } from '../config/database.js';
import { DateTime } from 'luxon';

/* ---------------------- BASE ---------------------- */

/**
 * Fetch all users with role info, omit sensitive data
 */
const fetchAll = async () =>
  prisma.users.findMany({
    include: {
      roles: true,
      _count: { select: { recipes: true, reviews: true } },
    },
    omit: { password_hash: true },
  });

/**
 * Find user by ID with role info
 * @param {number} userId - User ID
 * @returns {Promise<object>} User object with roles included
 */
const findById = async (userId) =>
  prisma.users.findUnique({
    where: { user_id: userId },
    include: { roles: true },
    omit: { password_hash: true },
  });

/**
 * Update user role by looking up role_id from label
 * @param {number} userId - User ID to update
 * @param {string} roleLabel - Role label to lookup
 * @returns {Promise<object>} Updated user with roles
 * @throws {object} Error if role not found
 */
const updateRole = async (userId, roleLabel) => {
  const role = await prisma.roles.findFirst({
    where: { label: roleLabel },
  });
  if (!role) {
    throw {
      code: 'ROLE_NOT_FOUND',
      message: `Rôle "${roleLabel}" introuvable`,
      status: 400,
    };
  }
  return prisma.users.update({
    where: { user_id: userId },
    data: { role_id: role.role_id, updated_at: new Date() },
    include: { roles: true },
    omit: { password_hash: true },
  });
};

/* ---------------------- FAVORITES ---------------------- */

/**
 * Returns favorite recipes for a user with full recipe info
 */
const findUserFavorites = async (userId) => {
  const favorites = await prisma.user_favorites.findMany({
    where: { user_id: Number(userId) },
    include: {
      recipes: true,
    },
  });

  return favorites.map((f) => f.recipes);
};

/**
 * Add a favorite for a user (safe upsert)
 */
const addFavoriteToUser = async (userId, recipeId) => {
  return prisma.user_favorites.upsert({
    where: {
      recipe_id_user_id: { recipe_id: Number(recipeId), user_id: Number(userId) },
    },
    create: {
      recipe_id: Number(recipeId),
      user_id: Number(userId),
    },
    update: {}, // does nothing if already exists
  });
};

/**
 * Remove a favorite for a user safely
 */
const removeFavoriteFromUser = async (userId, recipeId) => {
  try {
    return await prisma.user_favorites.delete({
      where: {
        recipe_id_user_id: { recipe_id: Number(recipeId), user_id: Number(userId) },
      },
    });
  } catch (err) {
    // If the record doesn't exist, just ignore
    if (err.code === 'P2025') return null;
    throw err;
  }
};

/* ---------------------- ACCOUNT DELETION ---------------------- */

const markedForDeletion = async (userId) =>
  prisma.users.update({
    where: { user_id: userId },
    data: {
      marked_for_deletion_at: new Date(),
      anonymized: true,
      updated_at: new Date(),
    },
  });

const restoreAccount = async (userId) => {
  return prisma.users.update({
    where: { user_id: userId },
    data: {
      marked_for_deletion_at: null,
      anonymized: false,
      updated_at: new Date(),
    },
  });
};

/* -------------------- BAN/UNBAN ---------------------- */

/**
 * Ban a user by setting ban fields
 * @param {number} userId - User ID to ban
 * @param {string} reason - Reason for the ban
 * @param {Date} until - Ban expiration date
 * @returns {Promise<object>} Updated user object
 */
const banUser = async (userId, reason, until) =>
  prisma.users.update({
    where: { user_id: userId },
    data: {
      banned_at: new Date(),
      ban_reason: reason,
      ban_until: until,
      updated_at: new Date(),
    },
    include: { roles: true },
    omit: { password_hash: true },
  });

/**
 * Remove ban from a user by clearing ban fields
 * @param {number} userId - User ID to unban
 * @returns {Promise<object>} Updated user object
 */
const unbanUser = async (userId) =>
  prisma.users.update({
    where: { user_id: userId },
    data: {
      banned_at: null,
      ban_reason: null,
      ban_until: null,
      updated_at: new Date(),
    },
    include: { roles: true },
    omit: { password_hash: true },
  });

/* ---------------------- PROFILE UPDATE ---------------------- */

/**
 * Update user profile fields (pseudonyme, email)
 * @param {number} userId
 * @param {object} data - { pseudonyme?, email? }
 * @returns {Promise<object>} Updated user with roles
 */
const updateProfile = async (userId, data) => {
  return prisma.users.update({
    where: { user_id: userId },
    data: {
      ...data,
      updated_at: new Date(),
    },
    omit: { password_hash: true },
  });
};

/**
 * Update user avatar URL
 * @param {number} userId
 * @param {string} avatarUrl - Cloudinary URL
 * @returns {Promise<object>} Updated user with roles
 */
const updateAvatar = async (userId, avatarUrl) => {
  return prisma.users.update({
    where: { user_id: userId },
    data: {
      avatar_url: avatarUrl,
      updated_at: new Date(),
    },
    omit: { password_hash: true },
  });
};

// Used to store updated email from profile, pending verification
const updatePendingEmail = async (userId, pendingEmail) => {
  return prisma.users.update({
    where: { user_id: userId },
    data: {
      pending_email: pendingEmail,
      updated_at: new Date(),
    },
    omit: { password_hash: true },
  });
};

const updateDefaultServings = async (userId, defaultServings) => {
  return prisma.user_preferences.update({
    where: { user_id: userId },
    data: { default_servings: defaultServings, updated_at: new Date() },
  });
};

/* ---------------------- AUTOMATED CLEANUP ---------------------- */

const findUserToWipe = async () => {
  const cutoff = DateTime.now().minus({ days: 30 }).toJSDate();
  return prisma.users.findMany({
    where: {
      marked_for_deletion_at: { lte: cutoff },
      anonymized: true,
      NOT: { name: '' },
    },
  });
};

const wipeUserPersonnalInfo = async (userId) => {
  return prisma.users.update({
    where: { user_id: userId },
    data: {
      name: '',
      surname: '',
      email: `deleted_${userId}@void.cookly`,
      pseudonyme: `[supprimé_${userId}]`,
      password_hash: 'DELETED',
      avatar_url: null,
    },
  });
};

/* ---------------------- GDPR EXPORT ---------------------- */

const exportUserData = async (userId) => {
  return prisma.users.findUnique({
    where: { user_id: userId },
    omit: {
      password_hash: true,
      email_verify_token: true,
      email_verify_expires: true,
      password_reset_expires: true,
      password_reset_token: true,
    },
    include: {
      roles: { select: { label: true } },
      recipes: {
        include: {
          recipe_tags: { include: { tags: { select: { label: true } } } },
          steps: { select: { step_order: true, description: true } },
        },
      },
      reviews: {
        select: {
          reviews_id: true,
          quality_rating: true,
          perceived_difficulty: true,
          comment_text: true,
          created_at: true,
          updated_at: true,
          is_edited: true,
          recipe_id: true,
        },
      },
      shopping_lists: {
        include: {
          shopping_lists_recipes: {
            include: { recipes: { select: { recipe_id: true, title: true } } },
          },
        },
      },
      active_shopping_lists: true,
      user_favorites: {
        include: { recipes: { select: { recipe_id: true, title: true } } },
      },
      user_preferences: { select: { default_servings: true } },
      notifications: {
        select: {
          type: true,
          message: true,
          target_type: true,
          target_id: true,
          read_at: true,
          created_at: true,
        },
      },
    },
  });
};
/*
 * Update user password
 * @param {number} userId - User ID to update
 * @param {string} newPassword - New hashed password
 */
const updatePassword = async (userId, newPassword) => {
  return prisma.users.update({
    where: { user_id: userId },
    data: {
      password_hash: newPassword,
      updated_at: new Date(),
    },
  });
};

export {
  fetchAll,
  updateRole,
  findById,
  findUserFavorites,
  addFavoriteToUser,
  removeFavoriteFromUser,
  markedForDeletion,
  restoreAccount,
  banUser,
  unbanUser,
  updateProfile,
  updateAvatar,
  updatePendingEmail,
  updateDefaultServings,
  findUserToWipe,
  wipeUserPersonnalInfo,
  exportUserData,
  updatePassword,
};
