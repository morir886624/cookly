import {
  fetchUnreadCount,
  fetchUserNotifications,
  readAllNotifications,
  readNotification,
  removeNotification,
} from '../services/notifications.service.js';
import { ValidationError } from '../utils/errors.js';

const getUserNotifications = async (req, res) => {
  const userId = parseInt(req.params.id);
  if (isNaN(userId)) throw new ValidationError('Identifiant invalide');
  const notifications = await fetchUserNotifications(userId);
  res.status(200).json({ notifications, total: notifications.length });
};

const getUnreadCount = async (req, res) => {
  const userId = parseInt(req.params.id);
  if (isNaN(userId)) throw new ValidationError('Identifiant invalide');
  const unread = await fetchUnreadCount(userId);
  res.status(200).json(unread);
};

const markNotificationsAsRead = async (req, res) => {
  const notifId = parseInt(req.params.notifId);
  if (isNaN(notifId)) throw new ValidationError('Identifiant invalide');
  const userId = req.user.user_id;
  if (isNaN(userId)) throw new ValidationError('Identifiant invalide');
  const marked = await readNotification(notifId, userId);
  res.status(200).json(marked);
};

const markAllNotificationsAsRead = async (req, res) => {
  const userId = req.user.user_id;
  if (isNaN(userId)) throw new ValidationError('Identifiant invalide');
  const marked = await readAllNotifications(userId);
  res.status(200).json(marked);
};

const deleteNotificationHandler = async (req, res) => {
  const notifId = parseInt(req.params.notifId);
  if (isNaN(notifId)) throw new ValidationError('Identifiant invalide');
  const userId = req.user.user_id;
  if (isNaN(userId)) throw new ValidationError('Identifiant invalide');
  await removeNotification(notifId, userId);
  res.sendStatus(204);
};

export {
  getUserNotifications,
  getUnreadCount,
  markNotificationsAsRead,
  markAllNotificationsAsRead,
  deleteNotificationHandler,
};
