import { prisma } from '../config/database.js';

const createNotification = async ({ userId, type, message, targetType, targetId }) => {
  return prisma.notifications.create({
    data: {
      user_id: userId,
      type,
      message,
      target_type: targetType,
      target_id: targetId,
    },
  });
};

const findNotificationByUserId = async (userId) => {
  return prisma.notifications.findMany({
    where: { user_id: userId },
    orderBy: { created_at: 'desc' },
  });
};

const findNotificationById = async (notificationId) => {
  return prisma.notifications.findUnique({
    where: { notification_id: notificationId },
  });
};

const countUnread = async (userId) => {
  return prisma.notifications.count({
    where: { user_id: userId, read_at: null },
  });
};

const markAsRead = async (notificationId) => {
  return prisma.notifications.update({
    where: { notification_id: notificationId },
    data: { read_at: new Date() },
  });
};

const markAllAsRead = async (userId) => {
  return prisma.notifications.updateMany({
    where: { user_id: userId, read_at: null },
    data: {
      read_at: new Date(),
    },
  });
};

const deleteNotification = async (notificationId) => {
  return prisma.notifications.delete({
    where: { notification_id: notificationId },
  });
};

export {
  createNotification,
  findNotificationByUserId,
  findNotificationById,
  countUnread,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};
