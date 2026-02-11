// src/stores/favoriteStore.js
import { create } from 'zustand';
import { getFavorites, addFavorite, removeFavorite } from '@/services/api';

/**
 * FavoriteStore — manages user favorite recipes using Zustand.
 *
 * Stores only recipe IDs for efficient lookups and provides actions to:
 * - Fetch favorites from the API
 * - Add a recipe to favorites
 * - Remove a recipe from favorites
 * - Toggle favorite status
 * - Check if a recipe is marked as favorite
 *
 * @typedef {object} FavoriteStore
 * @property {number[]} favorites - Array of recipe IDs marked as favorites
 * @property {boolean} loadingFavorites - Indicates whether favorites are being fetched
 * @property {string|null} errorFavorites - Error message related to favorites operations
 *
 * @property {(userId: number) => Promise<void>} fetchFavorites - Loads favorites from the API
 * @property {(userId: number, recipeId: number) => Promise<void>} addFavorite - Adds a recipe to favorites
 * @property {(userId: number, recipeId: number) => Promise<void>} removeFavorite - Removes a recipe from favorites
 * @property {(userId: number, recipeId: number) => Promise<void>} toggleFavorite - Toggles favorite status
 * @property {(recipeId: number) => boolean} isFavorite - Checks if a recipe is in favorites
 *
 * @returns {FavoriteStore} Zustand store for managing recipe favorites
 */

export const useFavoriteStore = create((set, get) => ({
  favorites: [], // array of recipe IDs
  loadingFavorites: false,
  errorFavorites: null,

  // Fetch favorites from the API and store only the IDs
  fetchFavorites: async (userId) => {
    set({ loadingFavorites: true, errorFavorites: null });
    try {
      const favoritesData = await getFavorites(userId);
      // Normalization: keep only the IDs
      const favoriteIds = favoritesData.map((r) => r.id);
      set({ favorites: favoriteIds, loadingFavorites: false });
    } catch (error) {
      set({
        errorFavorites: error.message,
        loadingFavorites: false,
      });
    }
  },

  // Add a recipe to favorites
  addFavorite: async (userId, recipeId) => {
    try {
      await addFavorite(userId, recipeId);
      await get().fetchFavorites(userId);
    } catch (error) {
      set({ errorFavorites: error.message });
    }
  },

  // Remove a recipe from favorites
  removeFavorite: async (userId, recipeId) => {
    try {
      await removeFavorite(userId, recipeId);
      await get().fetchFavorites(userId);
    } catch (error) {
      set({ errorFavorites: error.message });
    }
  },

  // Toggle favorite status (add if not favorite, remove if already favorite)
  toggleFavorite: async (userId, recipeId) => {
    const { favorites } = get();
    if (favorites.includes(recipeId)) {
      await get().removeFavorite(userId, recipeId);
    } else {
      await get().addFavorite(userId, recipeId);
    }
  },

  // Check if a recipe is in favorites
  isFavorite: (recipeId) => {
    return get().favorites.includes(recipeId);
  },

  // RESET the STORE
  resetFavorites: () => {
    set({
      favorites: [],
      loadingFavorites: false,
      errorFavorites: null,
    });
  },
}));
