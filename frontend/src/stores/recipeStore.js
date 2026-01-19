// src/stores/recipeStore.js
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { fetchFoodList, fetchTagsList } from '../services/api'; // doit retourner un array

/**
 * Zustand store for managing recipes state.
 *
 * @store useRecipeStore
 *
 * @state
 * @property {Array<object>} recipes
 *   List of recipes returned by the API.
 *
 * @property {boolean} loading
 *   Indicates whether recipes are currently being fetched.
 *
 * @property {string|null} error
 *   Error message if fetching recipes fails, otherwise null.
 *
 * @actions
 * @property {Function} fetchRecipes
 *   Fetches recipes from the API.
 *   - Sets `loading` to true before the request
 *   - Normalizes API response shape
 *   - Updates `recipes` on success
 *   - Sets `error` on failure
 *
 * @example
 * const { recipes, loading, error, fetchRecipes } = useRecipeStore();
 *
 * useEffect(() => {
 *   fetchRecipes();
 * }, []);
 */
export const useRecipeStore = create(
  devtools((set, get) => ({
    recipes: [],
    tags: [],
    selectedFilters: {
      tagIds: [],
      searchText: '',
    },
    recipePortions: {},
    loading: false,
    error: null,

    fetchRecipes: async () => {
      set({ loading: true, error: null });
      try {
        const data = await fetchFoodList();
        const recipes = Array.isArray(data) ? data : (data.recipes ?? []);

        const normalizeRecipes = recipes.map((recipe) => ({
          ...recipe,
          tagIds: recipe.tagIds.map(Number),
        }));

        set({ recipes: normalizeRecipes, loading: false });
      } catch (err) {
        set({ error: err.message || 'Impossible de charger les recettes', loading: false });
      }
    },

    fetchTags: async () => {
      try {
        const data = await fetchTagsList();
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
  }))
);
