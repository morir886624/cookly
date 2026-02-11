import useIngredientTagStore from '@/stores/ingredientTagStore';
import { useEffect } from 'react';

/**
   * Facade hook that wraps ingredientTagStore for the admin management page.
   *
   * - Loads all data (ingredients, tags, categories, units) on mount via Promise.all
   * - Exposes store state and mutation actions to the page component
   * - The page doesn't import the store directly -- this hook is the single entry point
   *
   * @returns {object}
   * @property {Array} ingredients - List of ingredients from API
   * @property {Array} tags - List of tags from API
   * @property {Array} categories - Ingredient categories (reference data)
   * @property {Array} units - Measurement units (reference data)
   * @property {boolean} loading - True while fetching data
   * @property {string|null} error - Error message if fetch failed
   * @property {Function} fetchAllData - Refetch all data
   * @property {Function} addTag - (label) => create tag + refresh
   * @property {Function} editTag - (tagId, label) => update tag + refresh
   * @property {Function} removeTag - (tagId) => delete tag + refresh
   * @property {Function} addIngredient - (name, categoryId, unitIds) => create + refresh
   * @property {Function} editIngredient - (id, name, categoryId, unitIds) => update +
  refresh
   * @property {Function} removeIngredient - (id) => delete + refresh
   */
const useAdminIngredientsAndTags = () => {
  const {
    ingredients,
    tags,
    categories,
    units,
    loading,
    error,
    fetchAllData,
    addTag,
    editTag,
    removeTag,
    addIngredient,
    editIngredient,
    removeIngredient,
  } = useIngredientTagStore();

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);
  return {
    ingredients,
    tags,
    categories,
    units,
    loading,
    error,
    fetchAllData,
    addTag,
    editTag,
    removeTag,
    addIngredient,
    editIngredient,
    removeIngredient,
  };
};

export default useAdminIngredientsAndTags;
