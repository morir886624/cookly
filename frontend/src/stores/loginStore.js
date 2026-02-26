// src/stores/loginStore.js

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { getMe, loginUser } from '../services/api';
import { useFavoriteStore } from './favoriteStore';
import { useRecipeStore } from './recipeStore';
import useNotificationsStore from './notificationsStore';

const useLoginStore = create(
  persist(
    devtools((set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,
      error: null,
      hasHydrated: false,

      // Action : Login
      // eslint-disable-next-line jsdoc/require-jsdoc
      login: async ({ email, password }) => {
        set({ loading: true, error: null });
        try {
          // First API call
          const data = await loginUser({ email, password });

          const userData = await getMe(data.token);
          set({
            user: userData,
            token: data.token,
            refreshToken: data.refreshToken,
            isAuthenticated: true,
            loading: false,
          });
        } catch (err) {
          set({
            error: err.message || 'Impossible de se connecter',
            loading: false,
          });
          return false;
        }
      },

      // Fills store with user data from /auth/me after email login
      // eslint-disable-next-line jsdoc/require-jsdoc
      setUser: (userData) => {
        set({
          user: userData,
        });
      },

      // eslint-disable-next-line jsdoc/require-jsdoc
      setAuthToken: ({ accessToken, refreshToken }) => {
        set({
          token: accessToken,
          refreshToken: refreshToken,
          isAuthenticated: true,
        });
      },

      logoutUser: () => {
        // Reset du store
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          loading: false,
          error: null,
        });
        // Reset the favorite store
        useFavoriteStore.getState().resetFavorites();
        useRecipeStore.getState().clearPortions();
        useNotificationsStore.getState().resetNotifications();
      },

      clearErrors: () => {
        set({ error: null });
      },
    })),
    {
      name: 'auth-store',
      // eslint-disable-next-line jsdoc/require-jsdoc
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        error: state.error,
      }),
      onRehydrateStorage: () => (state, error) => {
        state.hasHydrated = true;
      },
    }
  )
);

export default useLoginStore;
