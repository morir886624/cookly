import { prisma } from '../config/database';

const findValidatedRecipes = async () => {
  return prisma.recipes.findMany({
    where: {
      status: {
        label: 'validated',
      },
    },
    include: {
      recipe_tags: {
        include: { tags: true },
      },
      users: {
        select: {
          user_id: true,
          pseudonyme: true,
        },
      },
    },
  });
};

const fecthRecipeById = async (recipeId) => {
  return prisma.recipes.findUnique({
    where: { recipeId },
    include: {
      recipe_ingredients: true,
      steps: true,
      recipe_tags: {
        include: {
          tags: true,
        },
      },
      users: {
        select: {
          user_id: true,
          pseudonyme: true,
        },
      },
    },
  });
};

export { findValidatedRecipes };
