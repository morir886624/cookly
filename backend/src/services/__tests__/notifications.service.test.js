import {
  createNotificationService,
  fetchUserNotifications,
  fetchUnreadCount,
  readNotification,
  readAllNotifications,
  removeNotification,
} from '../notifications.service.js';
import {
  createNotification,
  findNotificationByUserId,
  countUnread,
  markAsRead,
  deleteNotification,
  findNotificationById,
  markAllAsRead,
} from '../../repositories/notifications.repository.js';
import { NotFoundError, ForbiddenError } from '../../utils/errors.js';

jest.mock('../../repositories/notifications.repository.js');

const mockNotif = {
  notification_id: 10,
  user_id: 1,
  type: 'recipe_hidden',
  message: 'Votre recette a été masquée',
  is_read: false,
  created_at: new Date('2026-01-01'),
};

/* ---------------------- createNotificationService ---------------------- */

describe('notifications.service - createNotificationService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls createNotification and returns camelCase result', async () => {
    createNotification.mockResolvedValue(mockNotif);

    const result = await createNotificationService({
      userId: 1,
      type: 'recipe_hidden',
      message: 'Votre recette a été masquée',
      targetType: 'recipe',
      targetId: 3,
    });

    expect(createNotification).toHaveBeenCalledWith({
      userId: 1,
      type: 'recipe_hidden',
      message: 'Votre recette a été masquée',
      targetType: 'recipe',
      targetId: 3,
    });
    expect(result.notificationId).toBe(10);
    expect(result.isRead).toBe(false);
  });
});

/* ---------------------- fetchUserNotifications ---------------------- */

describe('notifications.service - fetchUserNotifications', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns camelCase notifications for user', async () => {
    findNotificationByUserId.mockResolvedValue([mockNotif]);

    const result = await fetchUserNotifications(1);

    expect(result[0].notificationId).toBe(10);
    expect(result[0].userId).toBe(1);
    expect(result[0].createdAt).toBeInstanceOf(Date);
  });
});

/* ---------------------- fetchUnreadCount ---------------------- */

describe('notifications.service - fetchUnreadCount', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns unreadCount from repository', async () => {
    countUnread.mockResolvedValue(3);

    const result = await fetchUnreadCount(1);

    expect(result.unreadCount).toBe(3);
  });
});

/* ---------------------- readNotification ---------------------- */

describe('notifications.service - readNotification', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when notification does not exist', async () => {
    findNotificationById.mockResolvedValue(null);
    await expect(readNotification(99, 1)).rejects.toThrow(NotFoundError);
  });

  it('throws ForbiddenError when notification belongs to another user', async () => {
    findNotificationById.mockResolvedValue(mockNotif); // user_id: 1
    await expect(readNotification(10, 42)).rejects.toThrow(ForbiddenError);
  });

  it('calls markAsRead and returns camelCase result', async () => {
    findNotificationById.mockResolvedValue(mockNotif);
    markAsRead.mockResolvedValue({ ...mockNotif, is_read: true });

    const result = await readNotification(10, 1);

    expect(markAsRead).toHaveBeenCalledWith(10, 1);
    expect(result.isRead).toBe(true);
  });
});

/* ---------------------- readAllNotifications ---------------------- */

describe('notifications.service - readAllNotifications', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns count of marked notifications', async () => {
    markAllAsRead.mockResolvedValue({ count: 5 });

    const result = await readAllNotifications(1);

    expect(result).toBe(5);
  });
});

/* ---------------------- removeNotification ---------------------- */

describe('notifications.service - removeNotification', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when notification does not exist', async () => {
    findNotificationById.mockResolvedValue(null);
    await expect(removeNotification(99, 1)).rejects.toThrow(NotFoundError);
  });

  it('throws ForbiddenError when notification belongs to another user', async () => {
    findNotificationById.mockResolvedValue(mockNotif); // user_id: 1
    await expect(removeNotification(10, 42)).rejects.toThrow(ForbiddenError);
  });

  it('calls deleteNotification when owner requests deletion', async () => {
    findNotificationById.mockResolvedValue(mockNotif);
    deleteNotification.mockResolvedValue({});

    await removeNotification(10, 1);
    expect(deleteNotification).toHaveBeenCalledWith(10, 1);
  });
});
