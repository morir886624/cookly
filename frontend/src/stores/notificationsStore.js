import { getUnreadNotificationsCount, markAllAsRead } from '@/services/api/notifications';
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

const useNotificationsStore = create(
  devtools((set) => ({
    unreadCount: 0,

    fetchUnreadCount: async (userId) => {
      const unreadCount = await getUnreadNotificationsCount(userId);
      set({ unreadCount });
    },

    markAllRead: async (userId) => {
      await markAllAsRead(userId);
      set({ unreadCount: 0 });
    },

    resetNotifications: () => {
      set({ unreadCount: 0 });
    },
  }))
);

export default useNotificationsStore;
