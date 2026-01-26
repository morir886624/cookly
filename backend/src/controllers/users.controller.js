import { findAllUsers, updateUserRole } from '../services/users.service.js';
import { ValidationError } from '../utils/errors.js';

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

export { getAllUsers, updateUserRoleHandler };
