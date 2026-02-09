import { prisma } from '../config/database';

const findAllIngredients = async () => {
  return prisma.ingredients.findMany({
    include: {
      categories: true,
      ingredient_units: {
        include: { units: true },
      },
      _count: {
        select: {
          recipe_ingredients: true,
        },
      },
    },
    orderBy: { name: 'asc' },
  });
};

const findIngredientById = async (ingredientId) => {
  return prisma.ingredients.findUnique({
    where: { ingredient_id: ingredientId },
    include: {
      categories: true,
      ingredient_units: {
        include: { units: true },
      },
      _count: {
        select: {
          recipe_ingredients: true,
        },
      },
    },
  });
};

const findAllCategories = async () => {
  return prisma.categories.findMany({
    orderBy: { label: 'asc' },
  });
};

const findAllUnits = async () => {
  return prisma.units.findMany({
    orderBy: { label: 'asc' },
  });
};

const createIngredient = async (name, categoryId, unitIds) => {
  return prisma.ingredients.create({
    data: {
      name,
      category_id: categoryId,
      ingredient_units: {
        create: unitIds.map((unitId) => ({ unit_id: unitId })),
      },
    },
  });
};

const updateIngredient = async (ingredientId, name, categoryId, unitIds) => {
  return prisma.$transaction(async (tx) => {
    // 1. Delete old units assocations that aren't used in recipes
    await tx.ingredient_units.deleteMany({
      where: {
        ingredient_id: ingredientId,
        NOT: {
          recipe_ingredients: { some: {} },
        },
      },
    });

    // 2. Get remaining unit associations (that have not been deleted just before)
    const remaining = await tx.ingredient_units.findMany({
      where: { ingredient_id: ingredientId },
      select: { unit_id: true },
    });
    const remainingIds = remaining.map((r) => r.unit_id);

    // 3. creat new associations (for units that are not already linked)
    const toCreate = unitIds.filter((uid) => !remainingIds.includes(uid));
    if (toCreate.length > 0) {
      await tx.ingredient_units.createMany({
        data: toCreate.map((unitId) => ({
          ingredient_id: ingredientId,
          unit_id: unitId,
        })),
      });
    }

    // 4. Update the ingredient itself
    return tx.ingredients.update({
      where: { ingredient_id: ingredientId },
      data: { name, category_id: categoryId },
    });
  });
};

const countRecipesUsingIngredient = async (ingredientId) => {
  return prisma.recipe_ingredients.count({
    where: {
      ingredient_id: ingredientId,
    },
  });
};

const deleteIngredient = async (ingredientId) => {
  return prisma.$transaction(async (tx) => {
    await tx.ingredient_units.deleteMany({
      where: {
        ingredient_id: ingredientId,
      },
    });
    return tx.ingredients.delete({
      where: {
        ingredient_id: ingredientId,
      },
    });
  });
};

export {
  findAllIngredients,
  findIngredientById,
  findAllCategories,
  findAllUnits,
  createIngredient,
  updateIngredient,
  countRecipesUsingIngredient,
  deleteIngredient,
};
