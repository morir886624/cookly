import { prisma } from '../config/database';

const findAllRecipes = async () => {
  return prisma.recipes.findMany({
    include: { recipe_tags: true },
  });
};

export { findAllRecipes };
