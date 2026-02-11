import {
  createIngredient,
  createTag,
  deleteIngredient,
  deleteTag,
  fetchCategories,
  fetchIngredients,
  fetchTags,
  fetchUnits,
  updateIngredient,
  updateTag,
} from '@/services/api';
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

const useIngredientTagStore = create(
  devtools((set, get) => ({
    ingredients: [],
    tags: [],
    categories: [],
    units: [],
    loading: false,
    error: null,

    fetchAllData: async () => {
      set({ loading: true, error: null });
      try {
        // Using Promise.all to load data only if every call succeeds
        // It takes an array of promises, resolves once the slowest is resolved
        // or fails if any fails.
        // We store fetch results in variables through destructiring. ingredients = fetchIngredients() etc...
        // We use shortand to set data (ingredients is the same as ingredient(key): ingredient(value from destructure array))
        const [ingredients, tags, categories, units] = await Promise.all([
          fetchIngredients(),
          fetchTags(),
          fetchCategories(),
          fetchUnits(),
        ]);
        set({ ingredients, tags, categories, units, loading: false });
      } catch (err) {
        set({ error: err.message || 'Erreur lors du chargement des données', loading: false });
      }
    },
    // eslint-disable-next-line jsdoc/require-jsdoc
    addTag: async (label) => {
      await createTag(label);
      await get().fetchAllData();
    },
    // eslint-disable-next-line jsdoc/require-jsdoc
    editTag: async (tagId, label) => {
      await updateTag(tagId, label);
      await get().fetchAllData();
    },
    // eslint-disable-next-line jsdoc/require-jsdoc
    removeTag: async (tagId) => {
      await deleteTag(tagId);
      await get().fetchAllData();
    },
    // eslint-disable-next-line jsdoc/require-jsdoc
    addIngredient: async (name, categoryId, unitIds) => {
      await createIngredient(name, categoryId, unitIds);
      await get().fetchAllData();
    },
    // eslint-disable-next-line jsdoc/require-jsdoc
    editIngredient: async (ingredientId, name, categoryId, unitIds) => {
      await updateIngredient(ingredientId, name, categoryId, unitIds);
      await get().fetchAllData();
    },

    // eslint-disable-next-line jsdoc/require-jsdoc
    removeIngredient: async (ingredientId) => {
      await deleteIngredient(ingredientId);
      await get().fetchAllData();
    },
  }))
);

export default useIngredientTagStore;
