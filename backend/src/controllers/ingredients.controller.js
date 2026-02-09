import {
  fetchAllIngredients,
  fetchIngredientsById,
  fetchAllUnits,
  fetchAllCategories,
  submitIngredient,
  modifyIngredient,
  removeIngredient,
} from '../services/ingredients.service.js';

const getIngredients = async (_req, res) => {
  const ingredients = await fetchAllIngredients();
  res.status(200).json({ ingredients, total: ingredients.length });
};

const getIngredientById = async (req, res) => {
  const id = parseInt(req.params.id);
  const ingredient = await fetchIngredientsById(id);
  res.status(200).json(ingredient);
};

const getCategories = async (_req, res) => {
  const categories = await fetchAllCategories();
  res.status(200).json({ categories });
};

const getUnits = async (_req, res) => {
  const units = await fetchAllUnits();
  res.status(200).json({ units });
};

const postIngredient = async (req, res) => {
  const { name, categoryId, unitIds } = req.body;
  const createdIngredient = await submitIngredient(name, categoryId, unitIds);
  res.status(201).json(createdIngredient);
};

const updateIngredientHandler = async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, categoryId, unitIds } = req.body;
  const updatedIngredient = await modifyIngredient(id, name, categoryId, unitIds);
  res.status(200).json(updatedIngredient);
};

const deleteIngredientHandler = async (req, res) => {
  const id = parseInt(req.params.id);
  await removeIngredient(id);
  res.status(204).send();
};

export {
  getIngredients,
  getIngredientById,
  getCategories,
  getUnits,
  postIngredient,
  updateIngredientHandler,
  deleteIngredientHandler,
};
