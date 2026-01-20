// src/stores/loginStore.js

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { login, register } from '../services/apiAuth';

const storedToken = localStorage.getItem('token');
const storedUser = localStorage.getItem('user');

export const useLoginStore = create(
  devtools((set) => ({
    user: storedUser ? JSON.parse(storedUser) : null,
    token: storedToken || null,
    isAuthenticated: !!storedToken,
    loading: false,
    error: null,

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
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
      } catch (err) {
        set({
          error: err.message || 'Impossible de se connecter',
          loading: false,
        });
        return false;
      }
    },

    // Action : Register
    registerUser: async ({ email, password }) => {
      set({ loading: true, error: null });
      try {
        const data = await register({ email, password });
        set({
          user: data.user,
          pseudonyme: `user${Date.now()}`,
          token: data.token,
          isAuthenticated: true,
          loading: false,
        });
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        return true;
      } catch (err) {
        set({
          error: err.message || 'Impossible de créer le compte ?',
          loading: false,
        });
        return false;
      }
    },
    
    logoutUser: () => {
      // Nettoyage du localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      // Reset du store
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: null,
      });
    }
  }))
);
