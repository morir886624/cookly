import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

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
  persist(
    devtools((set, get) => ({
      // State
      items: [],
      categories: [],
      summary: {
        totalItems: 0,
        checkedItems: 0,
        recipesCount: 0,
        lastUpdated: null,
      },
      recipeReferences: [],
      loading: false,
      error: null,

      // Actions

      /**
       * Generate shopping list from session recipes
       * Consolidates ingredients: if multiple recipes have "Pâtes (400g)",
       * they merge into one item with totalQuantity: 800g
       *
       * @param {Array} sessionRecipes - Array of recipe objects from sessionStore
       * @param {Array} categoriesLookup - Array of category objects for labels
       */
      generateListFromSessionRecipes: (sessionRecipes, categoriesLookup = []) => {
        set({ loading: true, error: null });

        try {
          if (!sessionRecipes || sessionRecipes.length === 0) {
            set({
              items: [],
              categories: [],
              summary: { totalItems: 0, checkedItems: 0, recipesCount: 0, lastUpdated: null },
              loading: false,
            });
            return;
          }

          // Step one : extract ingredients
          const allIngredients = [];
          sessionRecipes.forEach((item) => {
            if (item.recipe && item.recipe.ingredients && Array.isArray(item.recipe.ingredients)) {
              const portionRatio = item.portions / item.recipe.defaultServings;
              item.recipe.ingredients.forEach((ingredient) => {
                allIngredients.push({
                  ...ingredient,
                  quantity: ingredient.quantity * portionRatio,
                  recipeId: item.recipe.id,
                  recipeName: item.recipe.title,
                });
              });
            }
          });

          const recipeReferences = sessionRecipes.map((sr) => {
            return { recipeId: sr.recipe.id, servings: sr.portions };
          });

          // Step 2 Consolidate by name + unit = catId
          const ingredientMap = new Map();

          allIngredients.forEach((ingredient) => {
            // TODO: Fix duplicate key issue when same ingredient appears with different units
            // Currently itemId only uses name + categoryId, causing duplicates if units differ
            // Should include unit in ID generation: `${name}-${unit}-${categoryId}`gsw
            const key = `${ingredient.name}|${ingredient.unit}|${ingredient.categoryId}`;

            if (ingredientMap.has(key)) {
              // Add quantity to existing
              const existing = ingredientMap.get(key);
              existing.totalQuantity += Number(ingredient.quantity);
              existing.sources.push({
                recipeId: ingredient.recipeId,
                recipeName: ingredient.recipeName,
                quantity: Number(ingredient.quantity),
              });
            } else {
              // Create new
              const itemId = `${ingredient.name.toLowerCase().replace(/\s+/g, '-')}-${ingredient.categoryId}`;

              ingredientMap.set(key, {
                id: itemId,
                name: ingredient.name,
                totalQuantity: Number(ingredient.quantity),
                unit: ingredient.unit,
                categoryId: ingredient.categoryId,
                isChecked: false,
                sources: [
                  {
                    recipeId: ingredient.recipeId,
                    recipeName: ingredient.recipeName,
                    quantity: ingredient.quantity,
                  },
                ],
              });
            }
          });

          // Step 3 Convert Map to Array
          const consolidatedItems = Array.from(ingredientMap.values());

          // Step 4 Group by categoryId
          const categoryMap = new Map();

          categoriesLookup.forEach((cat) => {
            categoryMap.set(Number(cat.id), {
              categoryId: Number(cat.id),
              label: cat.label,
              items: [],
              checkedCount: 0,
              totalCount: 0,
            });
          });

          consolidatedItems.forEach((item) => {
            if (categoryMap.has(Number(item.categoryId))) {
              const category = categoryMap.get(Number(item.categoryId));
              category.items.push(item);
              category.totalCount += 1;
              if (item.isChecked) category.checkedCount += 1;
            }
          });

          const categories = Array.from(categoryMap.values()).filter((cat) => {
            return cat.totalCount > 0;
          });

          // Step 5 do the summary
          const checkedCount = consolidatedItems.filter((item) => item.isChecked).length;

          const summary = {
            totalItems: consolidatedItems.length,
            checkedItems: checkedCount,
            recipesCount: sessionRecipes.length,
            lastUpdated: new Date().toISOString(),
          };

          set({
            items: consolidatedItems,
            categories,
            summary,
            loading: false,
            recipeReferences,
          });
        } catch (error) {
          console.error('Error generating shopping list:', error);
          set({
            error: error.message || 'Erreur lors de la génération de la liste',
            loading: false,
          });
        }
      },

      /**
       * Toggle checkbox state for an item
       * Updates both store state and localStorage
       *
       * @param {string} itemId - ID of the item to toggle
       */
      toggleItemChecked: (itemId) => {
        set((state) => {
          // Update items array
          const updatedItems = state.items.map((item) =>
            item.id === itemId ? { ...item, isChecked: !item.isChecked } : item
          );

          // Update categories array
          const updatedCategories = state.categories.map((category) => {
            const updatedCategoryItems = category.items.map((item) =>
              item.id === itemId ? { ...item, isChecked: !item.isChecked } : item
            );

            return {
              ...category,
              items: updatedCategoryItems,
              checkedCount: updatedCategoryItems.reduce(
                (count, item) => count + (item.isChecked ? 1 : 0),
                0
              ),
            };
          });

          // Recalculate checked items count
          const checkedCount = updatedItems.filter((item) => item.isChecked).length;

          // const checkedState = {};
          // updatedItems.forEach((item) => {
          //   checkedState[item.id] = item.isChecked;
          // });

          return {
            items: updatedItems,
            categories: updatedCategories,
            summary: {
              ...state.summary,
              checkedItems: checkedCount,
            },
          };
        });
      },

      /**
       * Reinitialises list, clears checked items
       *  */
      reinitializeList: () => {
        set((state) => {
          const reinitializedItems = state.items.map((item) => ({
            ...item,
            isChecked: false,
          }));

          const reinitializedCategories = state.categories.map((category) => ({
            ...category,
            items: category.items.map((item) => ({
              ...item,
              isChecked: false,
            })),
            checkedCount: 0,
          }));

          return {
            items: reinitializedItems,
            categories: reinitializedCategories,
            summary: {
              ...state.summary,
              checkedItems: 0,
            },
          };
        });
      },

      /**
       *Clear entire list
       */
      clearList: () => {
        set({
          items: [],
          categories: [],
          recipeReferences: [],
          summary: { totalItems: 0, checkedItems: 0, recipesCount: 0, lastUpdated: null },
        });
      },

      /**
       * Helper : Get summary text for UI
       */
      getSummaryText: () => {
        const state = get();
        const { recipesCount, totalItems, checkedItems } = state.summary;
        if (totalItems === 0) {
          return 'Pas de liste générée. Sélectionnez des recettes pour préparer une session, ou utilisez vos listes sauvegardées';
        }
        return `Basée sur ${recipesCount} recettes${recipesCount > 1 ? 's' : ''} • ${checkedItems}/${totalItems} ingrédients cochés`;
      },
    })),
    {
      name: 'shopping-list',
      // eslint-disable-next-line jsdoc/require-jsdoc
      partialize: (state) => ({
        items: state.items,
        categories: state.categories,
        summary: state.summary,
        recipeReferences: state.recipeReferences,
      }),
    }
  )
);
export default useShoppingListStore;
