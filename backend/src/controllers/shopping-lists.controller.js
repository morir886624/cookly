import {
  fetchShoppingListsById,
  fetchUserShoppingLists,
  removeShoppingList,
  submitShoppingList,
} from '../services/shopping-lists.service.js';
import { ValidationError } from '../utils/errors.js';

const getUserShoppingLists = async (req, res) => {
  const userId = req.user.user_id;
  const shoppingLists = await fetchUserShoppingLists(userId);
  res.status(200).json({ shoppingLists });
};

const getShoppingListById = async (req, res) => {
  const userId = req.user.user_id;
  const shoppingListId = parseInt(req.params.id);
  if (isNaN(shoppingListId)) {
    throw new ValidationError('ID de liste invalide');
  }
  const shoppingList = await fetchShoppingListsById(shoppingListId, userId);
  res.status(200).json(shoppingList);
};

const createShoppingListHandler = async (req, res) => {
  const userId = req.user.user_id;
  const { name, items } = req.body;
  const created = await submitShoppingList(userId, name, items);
  res.status(201).json(created);
};

const deleteShoppingListHandler = async (req, res) => {
  const userId = req.user.user_id;
  const shoppingListId = parseInt(req.params.id);
  if (isNaN(shoppingListId)) {
    throw new ValidationError('ID de liste invalide');
  }
  await removeShoppingList(shoppingListId, userId);
  res.sendStatus(204);
};

export {
  getUserShoppingLists,
  getShoppingListById,
  createShoppingListHandler,
  deleteShoppingListHandler,
};
