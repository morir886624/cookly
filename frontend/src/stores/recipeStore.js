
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
 * @property {Array<Object>} recipes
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
  devtools((set) => ({
    recipes: [],
    tags: [],
    selectedFilters: {
      tagIds: [],
      searchText: ""
    },
    loading: false,
    error: null,

    fetchRecipes: async () => {
      set({ loading: true, error: null });
      try {
        const data = await fetchFoodList();
        // si l’API retourne un tableau direct:
        set({ recipes: Array.isArray(data) ? data : (data.recipes ?? []), loading: false });
      } catch (err) {
        set({ error: err.message || 'Impossible de charger les recettes', loading: false });
      }
    },

    fetchTags: async () => {
      try {
        const data = await fetchTagsList();
        const tags = Array.isArray(data) ? data : (data.tags ?? [])
        set({ tags })
      } catch (err) {
        set({ error: err.message || 'Impossible de charger les tags' })
      }
    },

    setSelectedFilters: (filters) => {
      set({ selectedFilters: filters });
    },
  }))
);
