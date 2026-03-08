import { fetchIngredients } from '@/services/api';
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

const initialIngredient = {
  name: '',
  ingredientId: null,
  quantity: '',
  unit: '',
  unitId: null,
  categoryId: null,
};

const initialStep = {
  description: '',
  photoUrl: '',
};

const initialRecipe = {
  title: '',
  preparationTime: '',
  cookingTime: '',
  defaultServings: 4,
  declaredDifficulty: 1,
  description: '',
  authorId: null,
  photoUrl: '',
  photoFileName: '',
  statusId: 0,
  tagIds: [],
  ingredients: [{ ...initialIngredient }],
  steps: [{ ...initialStep }],
};

const getInitialRecipe = () => ({
  ...initialRecipe,
  ingredients: [{ ...initialIngredient }],
  steps: [{ ...initialStep }],
});

const normalizeRecipe = (recipe = {}) => ({
  ...getInitialRecipe(),
  ...recipe,
  ingredients:
    Array.isArray(recipe.ingredients) && recipe.ingredients.length > 0
      ? recipe.ingredients
      : [{ ...initialIngredient }],
  steps:
    Array.isArray(recipe.steps) && recipe.steps.length > 0
      ? recipe.steps
      : [{ ...initialStep }],
});

export const useCreateRecipeStore = create(
  persist(
    devtools((set, _get) => ({
      recipe: getInitialRecipe(),
      loading: false,
      error: null,
      AllIngredientsUnits: [],

      fetchIngredients: async () => {
        set({ loading: true, error: null });
        try {
          const data = await fetchIngredients();
          const AllIngredientsUnits = Array.isArray(data) ? data : (data.ingredients ?? []);
          set({ AllIngredientsUnits, loading: false });
        } catch (err) {
          set({ error: err.message || 'Impossible de charger les ingrédients', loading: false });
        }
      },

      setRecipeField: (field, value) =>
        set((state) => ({
          recipe: {
            ...state.recipe,
            [field]: value,
          },
        })),

      setRecipeFields: (fields) =>
        set((state) => ({
          recipe: {
            ...state.recipe,
            ...fields,
          },
        })),

      setRecipe: (recipe) =>
        set({
          recipe: normalizeRecipe(recipe),
        }),

      resetRecipe: () =>
        set({
          recipe: getInitialRecipe(),
          error: null,
          loading: false,
        }),

      // Ingredients
      addIngredient: () =>
        set((state) => ({
          recipe: {
            ...state.recipe,
            ingredients: [...state.recipe.ingredients, { ...initialIngredient }],
          },
        })),

      updateIngredient: (index, newIngredient) =>
        set((state) => {
          const ingredients = [...state.recipe.ingredients];
          ingredients[index] = {
            ...ingredients[index],
            ...newIngredient,
          };

          return {
            recipe: {
              ...state.recipe,
              ingredients,
            },
          };
        }),

      removeIngredient: (index) =>
        set((state) => ({
          recipe: {
            ...state.recipe,
            ingredients: state.recipe.ingredients.filter((_, i) => i !== index),
          },
        })),

      swapIngredients: (from, to) =>
        set((state) => {
          const ingredients = [...state.recipe.ingredients];
          if (to < 0 || to >= ingredients.length) return state;

          [ingredients[from], ingredients[to]] = [ingredients[to], ingredients[from]];

          return {
            recipe: {
              ...state.recipe,
              ingredients,
            },
          };
        }),

      // Steps
      addStep: () =>
        set((state) => ({
          recipe: {
            ...state.recipe,
            steps: [...state.recipe.steps, { ...initialStep }],
          },
        })),

      updateStep: (index, value) =>
        set((state) => {
          const steps = [...state.recipe.steps];
          steps[index] = value;

          return {
            recipe: {
              ...state.recipe,
              steps,
            },
          };
        }),

      removeStep: (index) =>
        set((state) => ({
          recipe: {
            ...state.recipe,
            steps: state.recipe.steps.filter((_, i) => i !== index),
          },
        })),

      swapSteps: (from, to) =>
        set((state) => {
          const steps = [...state.recipe.steps];
          if (to < 0 || to >= steps.length) return state;

          [steps[from], steps[to]] = [steps[to], steps[from]];

          return {
            recipe: {
              ...state.recipe,
              steps,
            },
          };
        }),

      // Tags
      addTag: (value) =>
        set((state) => ({
          recipe: {
            ...state.recipe,
            tagIds: [...state.recipe.tagIds, value],
          },
        })),

      removeTag: (value) =>
        set((state) => ({
          recipe: {
            ...state.recipe,
            tagIds: state.recipe.tagIds.filter((v) => v !== value),
          },
        })),
    })),
    {
      name: 'create-recipe-store',
      version: 3,
      partialize: (state) => ({
        recipe: state.recipe,
      }),
    }
  )
);
