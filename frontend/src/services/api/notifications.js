import fetchWithAuth from './apiClient';
import { API_URL } from './config';

export const getNotifications = async (userId) => {
  try {
    const data = await fetchWithAuth(`${API_URL}/users/${userId}/notifications`);
    return data.notifications || [];
  } catch (error) {
    if (!error.isAuthError) {
      if (import.meta.env.DEV) console.error('getNotifications error:', error);
    }
    // Safe empty array to avoid crash in notificationsStore
    return [];
  }
};

export const getUnreadNotificationsCount = async (userId) => {
  try {
    const data = await fetchWithAuth(`${API_URL}/users/${userId}/notifications/unread`);
    return data.unreadCount || 0;
  } catch (error) {
    if (!error.isAuthError) {
      if (import.meta.env.DEV) console.error('getUnreadNotificationsCount error:', error);
    }
    // Safe 0 to avoid crash in notificationsStore
    return 0;
  }
};

export const markAllAsRead = async (userId) => {
  try {
    await fetchWithAuth(`${API_URL}/users/${userId}/notifications/read-all`, {
      method: 'PATCH',
    });
  } catch (error) {
    if (import.meta.env.DEV) console.error('markAllAsRead error:', error);
  }
};
