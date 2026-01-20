import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

const STORAGE_KAY = 'shoppingList_v1';

/**
 * Zustand store for managing shopping list state.
 * Shopping list is derived from session-selected recipes.
 *
 * @store useShoppingListStore
 *
 * Flow:
 * 1. User selects recipes in Session page (stored in sessionStore)
 * 2. Shopping List page calls generateListFromSessionRecipes()
 * 3. Store consolidates ingredients, groups by category
 * 4. User checks items, state saved to localStorage
 * 5. Reinitialize clears checks, but keeps items
 */
const useShoppingListStore = create(
  devtools((set, get) => ({
    // State
    items: [],
    categories: [],
    summary: {
      totalItems: 0,
      checkItems: 0,
      recipesCount: 0,
      lastUpdated: null,
    },
    loading: false,
    erro: null,

    // Actions

    /**
     * Generate shopping list from session recipes
     * Consolidates ingredients: if multiple recipes have "Pâtes (400g)",
     * they merge into one item with totalQuantity: 800g
     *
     * @param {Array} sessionRecipes - Array of recipe objects from sessionStore
     * @param {Array} categoriesLookup - Array of category objects for labels
     */
    set({loading: true, error: null});

    try {
      if (!sessionRecipes || sessionRecipes.length === 0) {
        set({
          items[],
          categories: [],
          summary:{ {totalItems: 0, checkItems: 0, recipesCount: 0, lastUpdated: null,}
    },
        })
      }
    } catch (error) {
      console.error(error);
    }
  }))
);

export default useShoppingListStore;
