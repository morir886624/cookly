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

const findRecipeById = async (recipeId) => {
  return prisma.recipes.findUnique({
    where: { recipe_id: Number(recipeId) },
    include: {
      recipe_ingredients: {
        include: {
          ingredients: true,
          ingredient_units: {
            include: {
              units: true,
            },
          },
        },
      },
      steps: true,
      status: true,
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

export { findValidatedRecipes, findRecipeById };
