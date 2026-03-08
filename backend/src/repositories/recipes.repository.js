import { prisma } from '../config/database';
import { ConflictError, ForbiddenError, NotFoundError } from '../utils/errors';
import { DateTime } from 'luxon';

const RECIPE_DETAILS_INCLUDE = {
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
      anonymized: true,
      marked_for_deletion_at: true,
    },
  },
};

const findPublishedRecipes = async () => {
  return prisma.recipes.findMany({
    where: {
      deleted_at: null,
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
          anonymized: true,
          marked_for_deletion_at: true,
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
      deleted_at: null,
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
          anonymized: true,
          marked_for_deletion_at: true,
        },
      },
    },
  });
};

// Used to display reicpe details
const findRecipeById = async (recipeId) => {
  return prisma.recipes.findFirst({
    where: {
      recipe_id: Number(recipeId),
      deleted_at: null,
    },
    include: RECIPE_DETAILS_INCLUDE,
  });
};

const findChildVersionByParentId = async (parentRecipeId, userId) => {
  return prisma.recipes.findFirst({
    where: {
      parent_recipe_id: parentRecipeId,
      user_id: userId,
      deleted_at: null,
      status: {
        label: {
          in: ['draft', 'pending'],
        },
      },
    },
    orderBy: {
      updated_at: 'desc',
    },
    include: RECIPE_DETAILS_INCLUDE,
  });
};

// Used for checking shopping-lists integrity
const findRecipesByIds = async (recipeIds) => {
  return prisma.recipes.findMany({
    where: {
      recipe_id: { in: recipeIds },
    },
    select: {
      recipe_id: true,
      deleted_at: true,
      updated_at: true,
    },
  });
};

/**
 * @param {number} recipeId
 * @param {string} statusLabel
 * @return {Promise<object>} Updated Recipe with status
 */
const updateStatus = async (recipeId, statusLabel) => {
  const status = await prisma.status.findFirst({
    where: {
      label: statusLabel,
    },
  });
  if (!status) {
    throw {
      code: 'STATUS_NOT_FOUND',
      message: `Statut "${statusLabel}" introuvable`,
      status: 400,
    };
  }
  return prisma.recipes.update({
    where: { recipe_id: recipeId },
    data: { status_id: status.status_id },
    include: { status: true },
  });
};

const createRecipe = async (data) => {
  const {
    title,
    preparationTime,
    cookingTime,
    defaultServings,
    description,
    photoUrl,
    isOfficial,
    declaredDifficulty,
    userId,
    statusId,
    tagIds,
    ingredients,
    steps,
    parentRecipeId,
  } = data;

  const recipe = await prisma.recipes.create({
    data: {
      title,
      preparation_time: preparationTime,
      cooking_time: cookingTime,
      default_servings: defaultServings,
      description,
      photo_url: photoUrl ?? null,
      is_official: isOfficial,
      declared_difficulty: declaredDifficulty,
      users: {
        connect: { user_id: userId },
      },
      status: {
        connect: { status_id: statusId },
      },
      ...(parentRecipeId
        ? {
            recipes: {
              connect: { recipe_id: parentRecipeId },
            },
          }
        : {}),
      recipe_tags: {
        create: tagIds.map((tagId) => ({
          tag_id: tagId,
        })),
      },
      recipe_ingredients: {
        create: ingredients.map((i) => ({
          quantity: i.quantity,
          ingredient_units: {
            connect: {
              ingredient_id_unit_id: {
                ingredient_id: i.ingredientId,
                unit_id: i.unitId,
              },
            },
          },
          ingredients: {
            connect: {
              ingredient_id: i.ingredientId,
            },
          },
        })),
      },
      steps: {
        create: steps.map((s, index) => ({
          step_order: index + 1,
          description: s.description,
          photo_url: s.photoUrl ?? null,
        })),
      },
    },
  });
  return recipe;
};

const updateRecipeById = async (recipeId, data) => {
  const {
    title,
    preparationTime,
    cookingTime,
    defaultServings,
    description,
    photoUrl,
    declaredDifficulty,
    statusId,
    tagIds,
    ingredients,
    steps,
  } = data;

  return prisma.$transaction(async (tx) => {
    await tx.recipe_tags.deleteMany({ where: { recipe_id: recipeId } });
    await tx.recipe_ingredients.deleteMany({ where: { recipe_id: recipeId } });
    await tx.steps.deleteMany({ where: { recipe_id: recipeId } });

    return tx.recipes.update({
      where: { recipe_id: recipeId },
      data: {
        title,
        preparation_time: preparationTime,
        cooking_time: cookingTime,
        default_servings: defaultServings,
        description,
        photo_url: photoUrl ?? null,
        declared_difficulty: declaredDifficulty,
        status_id: statusId,
        updated_at: new Date(),
        recipe_tags: {
          create: tagIds.map((tagId) => ({ tag_id: tagId })),
        },
        recipe_ingredients: {
          create: ingredients.map((ingredient) => ({
            quantity: ingredient.quantity,
            ingredient_units: {
              connect: {
                ingredient_id_unit_id: {
                  ingredient_id: ingredient.ingredientId,
                  unit_id: ingredient.unitId,
                },
              },
            },
            ingredients: {
              connect: {
                ingredient_id: ingredient.ingredientId,
              },
            },
          })),
        },
        steps: {
          create: steps.map((step, index) => ({
            step_order: index + 1,
            description: step.description,
            photo_url: step.photoUrl ?? null,
          })),
        },
      },
      include: {
        status: true,
      },
    });
  });
};

/**
   * Find all reviews for a recipe
   * @param {number} recipeId - Recipe ID
   * @returns {Promise<array>} Array of review objects with author
  info
   */
const findReviewsByRecipeId = async (recipeId) => {
  return prisma.reviews.findMany({
    where: { recipe_id: recipeId },
    include: {
      users: {
        select: {
          user_id: true,
          pseudonyme: true,
          anonymized: true,
          marked_for_deletion_at: true,
        },
      },
    },
    orderBy: { created_at: 'desc' },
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

const updateBadge = async (recipeId, data) => {
  return prisma.recipes.update({
    where: { recipe_id: recipeId },
    data,
  });
};

/**
 * Find all recipes by author with optional status filter
 * @param {number} userId
 * @param {Array<string>} [statuses] - Optional status filter
 * @returns {Promise<Array>} Array of recipe objects
 */
const findRecipesByAuthor = async (userId, statuses) => {
  const whereClause = {
    user_id: userId,
    deleted_at: null,
    ...(statuses ? { status: { label: { in: statuses } } } : {}),
  };

  return prisma.recipes.findMany({
    where: whereClause,
    include: { users: true, status: true, recipe_tags: true },
    orderBy: { created_at: 'desc' },
  });
};

const setRecipeMarkedForDeletion = async (recipeId) => {
  return prisma.recipes.update({
    where: { recipe_id: recipeId },
    data: { marked_for_deletion_at: new Date() },
  });
};

const clearRecipeMarkedForDeletion = async (recipeId) => {
  return prisma.recipes.update({
    where: { recipe_id: recipeId },
    data: { marked_for_deletion_at: null },
  });
};

const findRecipesForDeletionReminder = async () => {
  const day7 = DateTime.now().minus({ days: 7 }).toJSDate();
  const day8 = DateTime.now().minus({ days: 8 }).toJSDate();
  return prisma.recipes.findMany({
    where: {
      marked_for_deletion_at: { gte: day8, lte: day7 },
      deleted_at: null,
    },
    include: { users: true },
  });
};

const findRecipeForArchive = async () => {
  const cutoff = DateTime.now().minus({ days: 14 }).toJSDate();
  return prisma.recipes.findMany({
    where: {
      marked_for_deletion_at: { lte: cutoff },
      deleted_at: null,
    },
    include: { users: true },
  });
};

const archiveRecipe = async (recipeId) => {
  return prisma.recipes.update({
    where: { recipe_id: recipeId },
    data: { deleted_at: new Date() },
  });
};

const softDeleteRecipeById = async (recipeId) => {
  const deletedAt = new Date();
  return prisma.recipes.updateMany({
    where: {
      OR: [{ recipe_id: recipeId }, { parent_recipe_id: recipeId }],
    },
    data: { deleted_at: deletedAt },
  });
};

const mergeChildVersionIntoParent = async (childRecipeId, parentRecipeId) => {
  return prisma.$transaction(async (tx) => {
    const childRecipe = await tx.recipes.findUnique({
      where: { recipe_id: childRecipeId },
      include: {
        recipe_ingredients: true,
        recipe_tags: true,
        steps: true,
      },
    });

    if (!childRecipe) {
      throw new NotFoundError("Cette recette n'existe pas");
    }

    const publishedStatus = await tx.status.findFirst({
      where: {
        label: 'published',
      },
    });

    if (!publishedStatus) {
      throw new NotFoundError('Statut published introuvable');
    }

    await tx.recipe_tags.deleteMany({ where: { recipe_id: parentRecipeId } });
    await tx.recipe_ingredients.deleteMany({ where: { recipe_id: parentRecipeId } });
    await tx.steps.deleteMany({ where: { recipe_id: parentRecipeId } });

    await tx.recipes.update({
      where: { recipe_id: parentRecipeId },
      data: {
        title: childRecipe.title,
        preparation_time: childRecipe.preparation_time,
        cooking_time: childRecipe.cooking_time,
        default_servings: childRecipe.default_servings,
        declared_difficulty: childRecipe.declared_difficulty,
        description: childRecipe.description,
        photo_url: childRecipe.photo_url,
        status_id: publishedStatus.status_id,
        updated_at: new Date(),
        recipe_tags: {
          create: childRecipe.recipe_tags.map((tag) => ({ tag_id: tag.tag_id })),
        },
        recipe_ingredients: {
          create: childRecipe.recipe_ingredients.map((ingredient) => ({
            ingredient_id: ingredient.ingredient_id,
            unit_id: ingredient.unit_id,
            quantity: ingredient.quantity,
          })),
        },
        steps: {
          create: childRecipe.steps.map((step) => ({
            step_order: step.step_order,
            description: step.description,
            photo_url: step.photo_url,
          })),
        },
      },
    });

    await tx.recipe_tags.deleteMany({ where: { recipe_id: childRecipeId } });
    await tx.recipe_ingredients.deleteMany({ where: { recipe_id: childRecipeId } });
    await tx.steps.deleteMany({ where: { recipe_id: childRecipeId } });
    await tx.recipe_reports.deleteMany({ where: { recipe_id: childRecipeId } });
    await tx.user_favorites.deleteMany({ where: { recipe_id: childRecipeId } });
    await tx.shopping_lists_recipes.deleteMany({ where: { recipe_id: childRecipeId } });
    await tx.reviews.deleteMany({ where: { recipe_id: childRecipeId } });
    await tx.recipes.delete({ where: { recipe_id: childRecipeId } });

    return tx.recipes.findUnique({
      where: { recipe_id: parentRecipeId },
      include: RECIPE_DETAILS_INCLUDE,
    });
  });
};

export {
  findPublishedRecipes,
  findRecipeById,
  findChildVersionByParentId,
  findRecipesByIds,
  findRecipesByStatus,
  findReviewsByRecipeId,
  createRecipeReport,
  updateStatus,
  updateBadge,
  findRecipesByAuthor,
  createRecipe,
  setRecipeMarkedForDeletion,
  clearRecipeMarkedForDeletion,
  findRecipesForDeletionReminder,
  findRecipeForArchive,
  archiveRecipe,
  updateRecipeById,
  softDeleteRecipeById,
  mergeChildVersionIntoParent,
};
