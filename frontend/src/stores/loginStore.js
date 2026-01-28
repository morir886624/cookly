// src/stores/loginStore.js

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { login, register } from '../services/api';

export const useLoginStore = create(
  persist(
    devtools((set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,
      error: null,
      hasHydrated: false,
      registrationEmail: null, // Email en attente de vérification
      
      // Action : Login
      loginUser: async ({ email, password }) => {
        set({ loading: true, error: null });
        try {
          const data = await login({ email, password });
          set({
            user: data.user,
            token: data.token,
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

      // Action : Register - Envoie un email de vérification
      registerUser: async ({ email, password }) => {
        set({ loading: true, error: null });
        try {
          const data = await register({ email, password });
          set({
            email: email,
            password: password,
            loading: false,
            error: null,
          });

          return true;
        } catch (err) {
          set({
            error: err.message || 'Impossible de créer le compte',
            loading: false,
          });
          return false;
        }
      },

      logoutUser: () => {
        // Reset du store
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          loading: false,
          error: null,
          registrationEmail: null,
        });
      },

      clearErrors: () => {
        set({ error: null });
      },
    })),
    {
      name: 'auth-store',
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
