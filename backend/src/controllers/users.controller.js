import { findAllUsers, updateUserRole } from '../services/users.service.js';

/**
 * GET /api/admin/users
 * List all users (admin only)
 *
 * Responses:
 * 200: { users: [...], total: number }
 * 401: Unauthorized
 * 403: Forbidden
 * 500: Server error
 */
const getAllUsers = async (req, res) => {
  try {
    const users = await findAllUsers();
    res.status(200).json({ users, total: users.length });
  } catch (error) {
    console.error('getAllUsers error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Erreur serveur',
      },
    });
  }
};

/**
 * PATCH /api/users/:id/role
 * Update user role (admin only)
 *
 * Request body: { role: string } - Role label (user, moderator)
 *
 * Responses:
 * 200: { message: string, user: object }
 * 400: Invalid input or transition
 * 401: Unauthorized
 * 403: Forbidden
 * 404: User not found
 * 500: Server error
 */
const updateUserRoleHandler = async (req, res) => {
  try {
    // Validate userId
    const userId = parseInt(req.params.id);
    if (isNaN(userId)) {
      return res.status(400).json({
        error: {
          code: 'INVALID_ID',
          message: 'ID utilisateur invalide',
        },
      });
    }
    // Validate request body
    const { role } = req.body;
    if (!role) {
      return res.status(400).json({
        error: {
          code: 'MISSING_FIELD',
          message: 'Le champ "rôle" est obligatoire',
        },
      });
    }

    const updatedUser = await updateUserRole(userId, role);

    return res.status(200).send({
      message: 'Rôle modifié',
      user: updatedUser,
    });
  } catch (error) {
    return res.status(error.status).json({
      error: {
        code: error.code,
        message: error.message,
      },
    });
  }
};

export { getAllUsers, updateUserRoleHandler };
