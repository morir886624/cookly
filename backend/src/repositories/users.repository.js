import { prisma } from '../config/database.js';

/**
 * Fetch all users with role info, omit sensitive data
 */
const fetchAll = async () =>
  prisma.users.findMany({
    include: { roles: true },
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

export { fetchAll, updateRole, findById };
