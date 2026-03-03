import {
  createShoppingList,
  deleteActiveShoppingList,
  deleteShoppingList,
  findActiveShoppingList,
  findAllShoppingListsByUser,
  findShoppingListsById,
  saveActiveShoppingList,
} from '../repositories/shopping-lists.repository.js';
import { ForbiddenError, NotFoundError, ValidationError } from '../utils/errors.js';
import { snakeToCamel } from '../utils/formatKeys.js';

// Transforms

const transformShoppingListSummary = (dbList) => {
  return {
    shoppingListId: dbList.list_id,
    name: dbList.name,
    createdAt: dbList.created_at,
    itemsCount: dbList.shopping_lists_recipes.length,
  };
};

const transformShoppingListDetails = (dbList) => {
  const items = dbList.shopping_lists_recipes.map((sl) => {
    let status = 'valid';
    if (sl.recipes.deleted_at) {
      status = 'deleted';
    } else if (sl.recipes.updated_at > dbList.created_at) {
      status = 'modified';
    }

    return {
      recipeId: sl.recipe_id,
      recipeTitle: sl.recipes.title,
      servings: sl.servings,
      status,
    };
  });

  const hasStaleRefs = items.some((item) => item.status !== 'valid');

  return {
    shoppingListId: dbList.list_id,
    name: dbList.name,
    createdAt: dbList.created_at,
    hasStaleRefs,
    items,
  };
};

// Helpers

const findListOrFail = async (shoppingListId) => {
  const shoppingList = await findShoppingListsById(shoppingListId);
  if (!shoppingList) throw new NotFoundError('Liste de courses introuvable');
  return shoppingList;
};

const checkOwnership = (shoppingList, userId) => {
  if (shoppingList.user_id !== userId) {
    throw new ForbiddenError("Vous ne pouvez accéder qu'à vos propre listes");
  }
};

// Service

const fetchUserShoppingLists = async (userId) => {
  const shoppingLists = await findAllShoppingListsByUser(userId);
  // Here .map passes each element as the first argument.
  // Is equivalent to shoppingLists.map((shoppingList) =>transformShoppingListSummary(shoppingList))
  return shoppingLists.map(transformShoppingListSummary);
};

const fetchShoppingListsById = async (shoppingListId, userId) => {
  const shoppingList = await findListOrFail(shoppingListId);
  checkOwnership(shoppingList, userId);
  return transformShoppingListDetails(shoppingList);
};

const submitShoppingList = async (userId, name, items) => {
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    throw new ValidationError('Le nom de la liste est requis.');
  }
  if (!Array.isArray(items) || items.length === 0) {
    throw new ValidationError('La liste doit contenir au moins une recette');
  }

  for (const item of items) {
    if (!item.recipeId || !Number.isFinite(item.recipeId)) {
      throw new ValidationError("Erreur d'identifiant");
    }
    if (!item.servings || !Number.isFinite(item.servings) || item.servings <= 0) {
      throw new ValidationError('Chaque élément doit avoir un nombre de portions valide');
    }
  }

  const created = await createShoppingList(userId, name.trim(), items);
  return transformShoppingListSummary(created);
};

const removeShoppingList = async (shoppingListId, userId) => {
  const shoppingList = await findListOrFail(shoppingListId);
  checkOwnership(shoppingList, userId);
  await deleteShoppingList(shoppingListId);
};

// Active lists

const fetchActiveShoppingList = async (userId) => {
  const activeShoppingList = await findActiveShoppingList(userId);
  if (!activeShoppingList) {
    throw new NotFoundError('Pas de liste active enregistrée');
  }
  return {
    data: activeShoppingList.data,
    updatedAt: activeShoppingList.updated_at,
  };
};

const submitActiveShoppingList = async (userId, data) => {
  if (!data) {
    throw new ValidationError('Les données sont requises');
  }
  if (typeof data !== 'object') {
    throw new ValidationError('Format de données invalide');
  }
  const upserted = await saveActiveShoppingList(userId, data);
  return { updatedAt: upserted.updated_at };
};

const removeActiveShoppingList = async (userId) => {
  const activeShoppingList = await findActiveShoppingList(userId);
  if (!activeShoppingList) {
    throw new NotFoundError("Cette liste n'existe pas");
  }
  await deleteActiveShoppingList(userId);
};

export {
  fetchUserShoppingLists,
  fetchShoppingListsById,
  submitShoppingList,
  removeShoppingList,
  fetchActiveShoppingList,
  submitActiveShoppingList,
  removeActiveShoppingList,
};
