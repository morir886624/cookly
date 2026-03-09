import { Router } from 'express';
import validate from '../middleware/validate.js';
import { banUserSchema, updateRoleSchema, updateProfileSchema } from '../schemas/users.schema.js';
import {
  getFavorites,
  addFavorite,
  removeFavorite,
  updateUserRoleHandler,
  deleteAccount,
  banUserHandler,
  unbanUserHandler,
  restoreAccountHandler,
  getMyRecipes,
  updateProfileHandler,
  uploadUserAvatarHandler,
  updatePrefencesHandler,
  exportUserDataHandler,
  updateUserPassword,
} from '../controllers/users.controller.js';
import { uploadAvatar } from '../middleware/multer.js';
import { authenticate, requireAdmin } from '../middleware/authenticate.js';
import asyncHandler from '../middleware/asyncHandler.js';
import {
  getUnreadCount,
  getUserNotifications,
  markNotificationsAsRead,
  deleteNotificationHandler,
  markAllNotificationsAsRead,
} from '../controllers/notifications.controller.js';

const router = Router();

router.delete('/:id', authenticate, asyncHandler(deleteAccount));
// Favorites management
router.get('/:id/favorites', authenticate, asyncHandler(getFavorites));
router.post('/:id/favorites', authenticate, asyncHandler(addFavorite));
router.delete('/:id/favorites/:recipeId', authenticate, asyncHandler(removeFavorite));
// User management for admin
router.patch(
  '/:id/role',
  authenticate,
  requireAdmin,
  validate(updateRoleSchema),
  asyncHandler(updateUserRoleHandler)
);
router.patch(
  '/:id/ban',
  authenticate,
  requireAdmin,
  validate(banUserSchema),
  asyncHandler(banUserHandler)
);
router.patch('/:id/unban', authenticate, requireAdmin, asyncHandler(unbanUserHandler));
router.patch('/:id/restore', authenticate, requireAdmin, asyncHandler(restoreAccountHandler));
// User's recipes
router.get('/:id/recipes', authenticate, asyncHandler(getMyRecipes));
// Notifications
router.get('/:id/notifications/unread', authenticate, asyncHandler(getUnreadCount));
router.get('/:id/notifications', authenticate, asyncHandler(getUserNotifications));
router.patch('/:id/notifications/read-all', authenticate, asyncHandler(markAllNotificationsAsRead));
router.patch('/:id/notifications/:notifId', authenticate, asyncHandler(markNotificationsAsRead));
router.delete('/:id/notifications/:notifId', authenticate, asyncHandler(deleteNotificationHandler));
// Profile update
router.patch(
  '/:id',
  authenticate,
  validate(updateProfileSchema),
  asyncHandler(updateProfileHandler)
);
router.put(
  '/:id/avatar',
  authenticate,
  uploadAvatar.single('avatar'),
  asyncHandler(uploadUserAvatarHandler)
);
router.get('/:id/export', authenticate, asyncHandler(exportUserDataHandler));
router.patch('/:id/preferences', authenticate, asyncHandler(updatePrefencesHandler));
router.patch('/:id/resetPassword', authenticate, asyncHandler(updateUserPassword));
router.put('/:id/password', authenticate, asyncHandler(updateUserPassword));

export default router;
