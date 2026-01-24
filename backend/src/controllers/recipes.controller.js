import { log } from 'node:console';
import { fetchAllRecipes } from '../services/recipes.service';

const getAllRecipes = async (req, res) => {
  const recipes = await fetchAllRecipes();
  console.log(recipes);
  res.status(200).json(recipes);
};

export { getAllRecipes };
