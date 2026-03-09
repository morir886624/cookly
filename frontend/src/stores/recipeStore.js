// src/stores/recipeStore.js
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import {
  fetchPublishedRecipes,
  fetchTags,
  fetchRecipesByStatus,
  getMyRecipes,
} from '../services/api';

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
       * @param {string} status - pending, hidden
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
          const tags = await fetchTags();
          set({ tags });
        } catch (err) {
          set({ error: err.message || 'Impossible de charger les tags' });
        }
      },

      setSelectedFilters: (filters) => {
        set({ selectedFilters: filters });
      },

      /**
       * Store user's portion adjustment for a recipe (persists across page navigation)
       *
       * @param {number} recipeId
       * @param {number} portions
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

      getRecipePortions: (recipeId, recipe, userDefaultServings) => {
        const state = get();
        if (state.recipePortions[recipeId]) {
          return state.recipePortions[recipeId];
        }
        return userDefaultServings ?? recipe?.defaultServings ?? 4;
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

      toggleRecipeBadge: (recipeId, field) =>
        set((state) => ({
          recipes: state.recipes.map((r) => (r.id === recipeId ? { ...r, [field]: !r[field] } : r)),
        })),
    })),
    {
      name: 'recipe-store',
      partialize: (state) => ({
        recipePortions: state.recipePortions,
        selectedFilters: state.selectedFilters,
      }),
    }
  )
);

/**
 * Zustand store for managing user's own recipes.
 *
 * @store useMyRecipesStore
 * @state
 * @property {Array<object>} myRecipes - List of user's recipes
 * @property {boolean} loading - Loading state
 * @property {string|null} error - Error message
 * @actions
 * @property {Function} fetchMyRecipes - Fetch user's recipes with optional status filter
 * @property {Function} clearMyRecipes - Clear the store
 */
export const useMyRecipesStore = create(
  devtools((set) => ({
    myRecipes: [],
    loading: false,
    error: null,

    /**
     * Fetch all recipes created by the authenticated user
     * @param {number} userId - User ID
     * @param {string} [status] - Optional comma-separated status filter (e.g., "draft,published")
     */
    fetchMyRecipes: async (userId, status) => {
      if (!userId) {
        set({ error: 'User ID is required', loading: false });
        return;
      }

      set({ loading: true, error: null });
      try {
        const data = await getMyRecipes(userId, status);

        const recipes = Array.isArray(data) ? data : (data.recipes ?? []);
        set({ myRecipes: recipes, loading: false });
      } catch (err) {
        set({
          error: err.message || 'Impossible de charger vos recettes',
          loading: false,
        });
      }
    },

    clearMyRecipes: () => {
      set({ myRecipes: [], loading: false, error: null });
    },

    removeRecipe: (recipeId) =>
      set((state) => ({
        myRecipes: state.myRecipes.filter((r) => r.id !== recipeId),
      })),
  }))
);
