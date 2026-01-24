import { findAllRecipes } from '../repositories/recipes.repository';

const fetchAllRecipes = async () => {
  const recipes = await findAllRecipes();
  return recipes;
};

export { fetchAllRecipes };
