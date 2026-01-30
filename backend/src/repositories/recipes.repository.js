import { prisma } from '../config/database';
import { ConflictError, ForbiddenError, NotFoundError } from '../utils/errors';

const findPublishedRecipes = async () => {
  return prisma.recipes.findMany({
    where: {
      status: {
        label: 'published',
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

const findRecipesByStatus = async (statuses) => {
  return prisma.recipes.findMany({
    where: {
      status: {
        label: {
          in: statuses,
        },
      },
    },
    include: {
      status: true,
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
const createRecipeReport = async (recipeId, userId, reason, details, authorId) => {
  const recipe = await prisma.recipes.findUnique({
    where: { recipe_id: recipeId },
  });
  if (!recipe) {
    throw new NotFoundError("Cette recette n'existe pas");
  }

  if (userId === authorId) {
    throw new ForbiddenError('Vous ne pouvez pas signaler votre propre contenu');
  }
  const existingReport = await prisma.recipe_reports.findUnique({
    where: {
      recipe_id_user_id: {
        recipe_id: recipeId,
        user_id: userId,
      },
    },
  });

  if (existingReport) {
    throw new ConflictError('Vous avez déjà signalé cette recette');
  }

  const report = await prisma.recipe_reports.create({
    data: {
      recipe_id: recipeId,
      user_id: userId,
      reason,
      details: details || null,
    },
  });
  return report;
};

export { findPublishedRecipes, findRecipeById, findRecipesByStatus, createRecipeReport };
