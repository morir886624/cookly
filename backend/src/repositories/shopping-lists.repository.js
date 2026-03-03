import { prisma } from '../config/database.js';

const findAllShoppingListsByUser = async (userId) => {
  return prisma.shopping_lists.findMany({
    where: { user_id: userId },
    include: { shopping_lists_recipes: true },
    orderBy: { created_at: 'desc' },
  });
};

const findShoppingListsById = async (shoppingListId) => {
  return prisma.shopping_lists.findUnique({
    where: { list_id: shoppingListId },
    include: {
      shopping_lists_recipes: {
        include: {
          recipes: {
            select: {
              title: true,
              deleted_at: true,
              updated_at: true,
            },
          },
        },
      },
    },
  });
};

const createShoppingList = async (userId, name, items) => {
  return prisma.shopping_lists.create({
    data: {
      name,
      user_id: userId,
      shopping_lists_recipes: {
        createMany: {
          data: items.map((item) => ({
            recipe_id: item.recipeId,
            servings: item.servings,
          })),
        },
      },
    },
    include: { shopping_lists_recipes: true },
  });
};

const deleteShoppingList = async (shoppingListId) => {
  return prisma.$transaction([
    prisma.shopping_lists_recipes.deleteMany({
      where: { list_id: shoppingListId },
    }),
    prisma.shopping_lists.delete({
      where: { list_id: shoppingListId },
    }),
  ]);
};

// Active lists

const findActiveShoppingList = async (userId) => {
  return prisma.active_shopping_lists.findUnique({
    where: { user_id: userId },
  });
};

const saveActiveShoppingList = async (userId, data) => {
  return prisma.active_shopping_lists.upsert({
    where: { user_id: userId },
    create: { user_id: userId, data },
    update: { data, updated_at: new Date() },
  });
};

const deleteActiveShoppingList = async (userId) => {
  return prisma.active_shopping_lists.delete({
    where: { user_id: userId },
  });
};

export {
  findAllShoppingListsByUser,
  findShoppingListsById,
  createShoppingList,
  deleteShoppingList,
  findActiveShoppingList,
  saveActiveShoppingList,
  deleteActiveShoppingList,
};
