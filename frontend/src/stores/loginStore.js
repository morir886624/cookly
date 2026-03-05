// src/stores/loginStore.js

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { getMe, loginUser } from '../services/api';
import { useFavoriteStore } from './favoriteStore';
import { useRecipeStore } from './recipeStore';
import useNotificationsStore from './notificationsStore';
import { API_URL } from '@/services/api/config';
import { useCreateRecipeStore } from './useCreateRecipeStore';

const useLoginStore = create(
  persist(
    devtools((set) => ({
      user: null,
      isAuthenticated: false,
      loading: false,
      error: null,
      hasHydrated: false,

      // Action : Login

      login: async ({ email, password }) => {
        set({ loading: true, error: null });
        try {
          // First API call
          await loginUser({ email, password });
          const userData = await getMe();
          set({
            user: userData,
            isAuthenticated: true,
            loading: false,
          });

          const { recipe, resetRecipe } = useCreateRecipeStore.getState();
          if (recipe.authorId && recipe.authorId !== userData.userId) {
            resetRecipe();
          }
        } catch (err) {
          set({
            error: err.message || 'Impossible de se connecter',
            loading: false,
          });
          return false;
        }
      },

      initAuth: async () => {
        try {
          const response = await fetch(`${API_URL}/auth/me`, {
            credentials: 'include',
          });
          if (!response.ok) {
            set({ user: null, isAuthenticated: false });
            return;
          }
          const userData = await response.json();
          set({ user: userData, isAuthenticated: true });
        } catch {
          set({ user: null, isAuthenticated: false });
        }
      },

      // Fills store with user data from /auth/me after email login

      setUser: (userData) => {
        set({
          user: userData,
          isAuthenticated: true,
        });
      },

      logoutUser: async () => {
        try {
          await fetch(`${API_URL}/auth/logout`, { method: 'POST', credentials: 'include' });
        } catch {
          //ignore
        }
        set({
          user: null,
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

      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        error: state.error,
      }),
      onRehydrateStorage: () => (state, _error) => {
        state.hasHydrated = true;
      },
    }
  )
);

export default useLoginStore;
