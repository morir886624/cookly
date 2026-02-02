// src/stores/recipeStore.js
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { fetchPublishedRecipes, fetchTags, fetchRecipesByStatus } from '../services/api';

/**
 * Zustand store for managing recipes state.
 *
 * @store useRecipeStore
 * @state
 * @property {Array<object>} recipes
 *   List of recipes returned by the API.
 * @property {boolean} loading
 *   Indicates whether recipes are currently being fetched.
 * @property {string|null} error
 *   Error message if fetching recipes fails, otherwise null.
 * @actions
 * @property {Function} fetchPublishedRecipes
 *   Fetches recipes from the API.
 *   - Sets `loading` to true before the request
 *   - Normalizes API response shape
 *   - Updates `recipes` on success
 *   - Sets `error` on failure
 * @example
 * const { recipes, loading, error, fetchPublishedRecipes } = useRecipeStore();
 * useEffect(() => {
 *   fetchPublishedRecipes();
 * }, []);
 */
export const useRecipeStore = create(
  persist(
    devtools((set, get) => ({
      recipes: [],
      pendingRecipes: [],
      hiddenRecipes: [],
      draftRecipes: [],
      tags: [],
      selectedFilters: {
        tagIds: [],
        searchText: '',
      },
      recipePortions: {},
      loading: false,
      error: null,

      fetchPublishedRecipes: async () => {
        set({ loading: true, error: null });
        try {
          const data = await fetchPublishedRecipes();
          const recipes = Array.isArray(data) ? data : (data.recipes ?? []);
          set({ recipes, loading: false });
        } catch (err) {
          set({ error: err.message || 'Impossible de charger les recettes', loading: false });
        }
      },

      /**
       *
       * @param {String} status - pending, hidden
       */
      fetchRecipesByStatus: async (status) => {
        set({ loading: true, error: null });
        try {
          const data = await fetchRecipesByStatus(status);
          const recipes = Array.isArray(data) ? data : (data.recipes ?? []);
          set(() => ({
            [`${status}Recipes`]: recipes,
            loading: false,
          }));
        } catch (err) {
          set({ error: err.message || 'Impossible de charger les recettes', loading: false });
        }
      },

      fetchTags: async () => {
        try {
          const data = await fetchTags();
          const tags = Array.isArray(data) ? data : (data.tags ?? []);
          const normalizedTags = tags.map((tag) => ({
            ...tag,
            id: Number(tag.id),
          }));
          set({ tags: normalizedTags });
        } catch (err) {
          set({ error: err.message || 'Impossible de charger les tags' });
        }
      },

      setSelectedFilters: (filters) => {
        set({ selectedFilters: filters });
      },

      /**
       * Store user's portion adjustment for a recipe (persists across page navigation)
       */
      setRecipePortions: (recipeId, portions) => {
        if (portions <= 0) return;
        set((state) => ({
          recipePortions: {
            ...state.recipePortions,
            [recipeId]: portions,
          },
        }));
      },

      getRecipePortions: (recipeId, recipe) => {
        const state = get();
        if (state.recipePortions[recipeId]) {
          return state.recipePortions[recipeId];
        }
        return recipe?.defaultServings || 4;
      },

      resetRecipePortions: (recipeId) => {
        set((state) => {
          const newPortions = { ...state.recipePortions };
          delete newPortions[recipeId];
          return { recipePortions: newPortions };
        });
      },

      clearPortions: () => {
        set({ recipePortions: {} });
      },
      
    })),
    {
      name: 'recipe-store',
    }
  )
);
