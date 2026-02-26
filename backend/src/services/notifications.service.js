import {
  createNotification,
  findNotificationByUserId,
  countUnread,
  markAsRead,
  deleteNotification,
  findNotificationById,
  markAllAsRead,
} from '../repositories/notifications.repository.js';
import { snakeToCamel } from '../utils/formatKeys.js';
import { ForbiddenError, NotFoundError } from '../utils/errors.js';

const createNotificationService = async ({ userId, type, message, targetType, targetId }) => {
  const result = await createNotification({ userId, type, message, targetType, targetId });
  return snakeToCamel(result);
};

const fetchUserNotifications = async (userId) => {
  const result = await findNotificationByUserId(userId);
  return snakeToCamel(result);
};

const fetchUnreadCount = async (userId) => {
  const result = await countUnread(userId);
  return { unreadCount: result };
};

const readNotification = async (notificationId, userId) => {
  const notif = await findNotificationById(notificationId);
  if (!notif) throw new NotFoundError('Notification introuvable');
  if (notif.user_id !== userId) throw new ForbiddenError('Accès non autorisé');

  const result = await markAsRead(notificationId, userId);
  return snakeToCamel(result);
};

const readAllNotifications = async (userId) => {
  const result = await markAllAsRead(userId);
  return result.count;
};

const removeNotification = async (notificationId, userId) => {
  const notif = await findNotificationById(notificationId);
  if (!notif) throw new NotFoundError('Notification introuvable');
  if (notif.user_id !== userId) throw new ForbiddenError('Accès non autorisé');

  const result = await deleteNotification(notificationId, userId);
  return result;
};

export {
  createNotificationService,
  fetchUserNotifications,
  fetchUnreadCount,
  readNotification,
  readAllNotifications,
  removeNotification,
};
