import { fetchAll, updateRole, findById } from '../repositories/users.repository.js';

/**
 * Fetch all users and transform to API format
 * - Converts snake_case DB fields to camelCase
 * - Extracts role label from nested roles object
 * - Omits sensitive fields (password)
 */
const findAllUsers = async () => {
  const users = await fetchAll();
  console.log(users);

  return users.map(({ user_id, is_active, created_at, updated_at, roles, ...rest }) => ({
    id: user_id,
    role: roles.label,
    isActive: is_active,
    createdAt: created_at,
    updatedAt: updated_at,
    ...rest,
  }));
};

/**
 * Update user role with validation
 * @param {number} userId - User ID to update
 * @param {string} newRoleLabel - New role label (user, moderator)
 * @returns {Promise<object>} Updated user object
 * @throws {object} Error with code, message, status
 */
const updateUserRole = async (userId, newRoleLabel) => {
  if (!newRoleLabel || typeof newRoleLabel !== 'string') {
    throw {
      code: 'INVALID_REQUEST',
      message: 'Le rôle doit être fourni',
      status: 400,
    };
  }

  const currentUser = await findById(userId);
  if (!currentUser) {
    throw {
      code: 'NOT_FOUND',
      message: `Utilisateur ${userId} introuvable`,
      status: 400,
    };
  }

  const currentRole = currentUser.roles.label;

  if (currentRole === 'admin') {
    throw {
      code: 'FORBIDDEN',
      message: "Impossible de modifier le rôle d'un administrateur",
      status: 403,
    };
  }

  const validTransitions = {
    user: ['moderator'],
    moderator: ['user'],
  };

  if (!validTransitions[currentRole]?.includes(newRoleLabel)) {
    throw {
      code: 'INVALID_TANSITION',
      message: `Transition de ${currentRole} vers ${newRoleLabel} non autorisée`,
      status: 400,
    };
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

export { findAllUsers, updateUserRole };
