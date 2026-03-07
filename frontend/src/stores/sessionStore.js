import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

const useSessionStore = create(
  persist(
    devtools((set, get) => ({
      ownerId: null,
      sessionRecipes: [],
      isFinalized: false,
      error: null,

      setOwner: (userId) => set({ ownerId: userId }),

      /**
       * Add recipe to session or update if exists
       * @param {object} recipe - Recipe object with id, defaultServings, ingredients
       * @param {number} portions - Number of portions for this recipe
       */
      addRecipeToSession: (recipe, portions) => {
        const state = get();

        const exists = state.sessionRecipes.find((item) => item.recipeId === recipe.id);

        if (exists) {
          set((s) => ({
            sessionRecipes: s.sessionRecipes.map((item) =>
              item.recipeId === recipe.id ? { ...item, portions } : item
            ),
          }));
        } else {
          set((s) => ({
            sessionRecipes: [
              ...s.sessionRecipes,
              {
                recipeId: recipe.id,
                portions,
                recipe,
              },
            ],
          }));
        }
      },
      // End of function

      /**
       *Update portions for recipe in session (only before finalization)
       * @param {number} recipeId
       * @param {number} newPortions
       * @returns {boolean} Succes status
       */
      updateSessionRecipePortions: (recipeId, newPortions) => {
        const state = get();

        if (state.isFinalized) {
          set({ error: 'Session confirmée, plus de modification possible.' });
          return false;
        }

        if (newPortions <= 0) {
          set({ error: 'Les portions doivent être supérieure à 0.' });
          return false;
        }

        set((s) => ({
          sessionRecipes: s.sessionRecipes.map((item) => {
            return item.recipeId === recipeId ? { ...item, portions: newPortions } : item;
          }),
        }));
        return true;
      },
      // End of function

      /**
       * Remove recipe from session (only before finalization)
       * @param {number} recipeId - Recipe ID to remove
       * @returns {boolean} Success status
       */
      removeRecipeFromSession: (recipeId) => {
        const state = get();

        if (state.isFinalized) {
          set({ error: 'Session confirmée, plus de modification possible.' });
          return false;
        }

        set((s) => ({
          sessionRecipes: s.sessionRecipes.filter((item) => item.recipeId !== recipeId),
        }));
        return true;
      },
      //End of function

      /**
       * Lock the session - portions cannot be edited after this
       * @returns {boolean} Success status
       */
      finalizeSession: () => {
        const state = get();

        if (state.sessionRecipes.length === 0) {
          set({ error: 'Au moins une recette nécéssaire.' });
          return false;
        }
        set({ isFinalized: true, error: null });
        return true;
      },
      // End of function

      /**
       * Clear entire session
       */
      clearSession: () => {
        set({
          sessionRecipes: [],
          isFinalized: false,
          error: null,
        });
      },
      // End of function

      /**
       * Get ingredients scaled by portion ratio
       * @param {number} recipeId - Recipe ID
       * @returns {Array} Scaled ingredients array
       *
       * @example
       * Recipe: 400g pasta for 4 servings
       * Session: 8 portions
       * Ratio: 8 / 4 = 2
       * Scaled: 400 × 2 = 800g pasta
       */
      getScaledIngredients: (recipeId) => {
        const state = get();
        const sessionItem = state.sessionRecipes.find((item) => item.recipeId === recipeId);

        if (!sessionItem) return [];
        const recipe = sessionItem.recipe;
        const portionRatio = sessionItem.portions / recipe.defaultServings;

        return recipe.ingredients.map((ingredients) => ({
          ...ingredients,
          quantity: ingredients.quantity * portionRatio,
        }));
      },

      // End of store
    })),
    {
      name: 'session-storage',

      partialize: (state) => ({
        ownerId: state.ownerId,
        sessionRecipes: state.sessionRecipes,
        isFinalized: state.isFinalized,
      }),
    }
  )
);

export { useSessionStore };
