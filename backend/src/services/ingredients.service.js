import {
  findAllIngredients,
  findIngredientById,
  findAllCategories,
  findAllUnits,
  createIngredient,
  updateIngredient,
  countRecipesUsingIngredient,
  deleteIngredient,
} from '../repositories/ingredients.repository.js';
import { ConflictError, NotFoundError, ValidationError } from '../utils/errors.js';

const fetchAllIngredients = async () => {
  const ingredients = await findAllIngredients();
  if (!ingredients) {
    throw new NotFoundError('Erreur lors de la récupération des ingrédients');
  }
  return ingredients.map((i) => {
    return {
      id: i.ingredient_id,
      name: i.name,
      categoryId: i.categories.category_id,
      categoryLabel: i.categories.label,
      units: i.ingredient_units.map((iu) => ({ id: iu.units.unit_id, label: iu.units.label })),
      recipeCount: i._count.recipe_ingredients,
    };
  });
};

const fetchIngredientsById = async (ingredientId) => {
  if (!ingredientId) {
    throw new ValidationError("L'ID de l'ingrédient est requise");
  }
  const i = await findIngredientById(ingredientId);
  if (!i) {
    throw new NotFoundError('Ingrédients non trouvé');
  }
  return {
    id: i.ingredient_id,
    name: i.name,
    categoryId: i.categories.category_id,
    categoryLabel: i.categories.label,
    units: i.ingredient_units.map((iu) => ({ id: iu.units.unit_id, label: iu.units.label })),
    recipeCount: i._count.recipe_ingredients,
  };
};

const fetchAllCategories = async () => {
  const categories = await findAllCategories();
  if (!categories) {
    throw new NotFoundError('Erreur lors de la récupération des catégories');
  }
  return categories.map((c) => {
    return {
      id: c.category_id,
      label: c.label,
    };
  });
};

const fetchAllUnits = async () => {
  const units = await findAllUnits();
  if (!units) {
    throw new NotFoundError('Erreur lors de la récupération des unités');
  }
  return units.map((u) => {
    return {
      id: u.unit_id,
      label: u.label,
    };
  });
};

const submitIngredient = async (name, categoryId, unitIds) => {
  if (!name) {
    throw new ValidationError('Le nom est requis');
  }
  if (name.length > 50) {
    throw new ValidationError('Le nom doit faire moins de 50 caractères');
  }
  if (!categoryId) {
    throw new ValidationError('La catégorie est requise');
  }
  if (!Array.isArray(unitIds) || unitIds.length === 0) {
    throw new ValidationError('Au moins une unités requise');
  }

  const result = await createIngredient(name.trim(), categoryId, unitIds);
  if (!result) {
    throw new ValidationError("Erreur lors de la créattion de l'ingrédient");
  }

  return {
    id: result.ingredient_id,
    name: result.name,
  };
};

const modifyIngredient = async (ingredientId, name, categoryId, unitIds) => {
  if (!ingredientId) {
    throw new ValidationError("L'id de l'ingrédient est requis");
  }
  if (!name) {
    throw new ValidationError('Le nom est requis');
  }
  if (name.length > 50) {
    throw new ValidationError('Le nom doit faire moins de 50 caractères');
  }
  if (!categoryId) {
    throw new ValidationError('La catégorie est requise');
  }
  if (!Array.isArray(unitIds) || unitIds.length === 0) {
    throw new ValidationError('Au moins une unités requise');
  }

  const ingredient = await findIngredientById(ingredientId);
  if (!ingredient) {
    throw new NotFoundError('Ingrédient introuvable');
  }
  const result = await updateIngredient(ingredientId, name.trim(), categoryId, unitIds);
  return result;
};

const removeIngredient = async (ingredientId) => {
  const ingredient = await findIngredientById(ingredientId);
  if (!ingredient) {
    throw new NotFoundError('Ingrédient introuvable');
  }
  const usage = await countRecipesUsingIngredient(ingredientId);
  if (usage > 0) {
    throw new ConflictError('Cet ingrédient est utilisé dans des recettes');
  }
  await deleteIngredient(ingredientId);
};

export {
  fetchAllIngredients,
  fetchIngredientsById,
  fetchAllUnits,
  fetchAllCategories,
  submitIngredient,
  modifyIngredient,
  removeIngredient,
};
