import {
  fetchShoppingListsById,
  fetchUserShoppingLists,
  submitShoppingList,
  removeShoppingList,
  fetchActiveShoppingList,
  submitActiveShoppingList,
  removeActiveShoppingList,
} from '../shopping-lists.service.js';
import {
  findShoppingListsById,
  findAllShoppingListsByUser,
  createShoppingList,
  deleteShoppingList,
  findActiveShoppingList,
  saveActiveShoppingList,
  deleteActiveShoppingList,
} from '../../repositories/shopping-lists.repository.js';
import { ValidationError, NotFoundError, ForbiddenError } from '../../utils/errors.js';

jest.mock('../../repositories/shopping-lists.repository.js');

describe('shopping-lists.service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // A helper to build a fake list from the DB
  // This is what the repository will return after Step 3
  const makeDbList = (overrides = {}) => ({
    list_id: 1,
    name: 'Ma liste',
    user_id: 99,
    created_at: new Date('2026-01-10'),
    shopping_lists_recipes: overrides.shopping_lists_recipes ?? [
      {
        recipe_id: 1,
        servings: 4,
        recipes: {
          title: 'Pasta Bolognese',
          deleted_at: null,
          updated_at: new Date('2026-01-01'),
        },
      },
    ],
  });

  it('returns hasStaleRefs false when all recipes are valid', async () => {
    findShoppingListsById.mockResolvedValue(makeDbList());

    const result = await fetchShoppingListsById(1, 99);

    expect(result.hasStaleRefs).toBe(false);
    expect(result.items[0].status).toBe('valid');
  });

  it('flags a deleted recipe with status deleted and sets hasStaleRefs true', async () => {
    findShoppingListsById.mockResolvedValue(
      makeDbList({
        shopping_lists_recipes: [
          {
            recipe_id: 1,
            servings: 4,
            recipes: {
              title: 'Pasta Bolognese',
              deleted_at: new Date('2026-02-01'), // set → deleted
              updated_at: new Date('2026-01-01'),
            },
          },
          {
            recipe_id: 2,
            servings: 2,
            recipes: {
              title: 'Soupe de légumes',
              deleted_at: null,
              updated_at: new Date('2026-01-01'),
            },
          },
        ],
      })
    );
    const result = await fetchShoppingListsById(1, 99);

    expect(result.hasStaleRefs).toBe(true);
    expect(result.items[0].status).toBe('deleted');
    expect(result.items[1].status).toBe('valid');
  });

  it('flags a modified recipe with status modified and sets hasStaleRefs true', async () => {
    findShoppingListsById.mockResolvedValue(
      makeDbList({
        shopping_lists_recipes: [
          {
            recipe_id: 1,
            servings: 4,
            recipes: {
              title: 'Pasta Bolognese',
              deleted_at: null,
              updated_at: new Date('2026-01-15'), // after list created_at (Jan 10) → modified
            },
          },
        ],
      })
    );

    const result = await fetchShoppingListsById(1, 99);

    expect(result.hasStaleRefs).toBe(true);
    expect(result.items[0].status).toBe('modified');
  });

  it('throws NotFoundError when list does not exist', async () => {
    findShoppingListsById.mockResolvedValue(null);
    await expect(fetchShoppingListsById(99, 1)).rejects.toThrow(NotFoundError);
  });

  it('throws ForbiddenError when userId does not match list owner', async () => {
    findShoppingListsById.mockResolvedValue(makeDbList()); // user_id: 99
    await expect(fetchShoppingListsById(1, 42)).rejects.toThrow(ForbiddenError);
  });
});

/* ---------------------- fetchUserShoppingLists ---------------------- */

describe('shopping-lists.service - fetchUserShoppingLists', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns mapped summary list', async () => {
    findAllShoppingListsByUser.mockResolvedValue([
      {
        list_id: 1,
        name: 'Semaine 1',
        created_at: new Date('2026-01-10'),
        shopping_lists_recipes: [{ recipe_id: 1 }, { recipe_id: 2 }],
      },
    ]);

    const result = await fetchUserShoppingLists(99);

    expect(result[0].shoppingListId).toBe(1);
    expect(result[0].name).toBe('Semaine 1');
    expect(result[0].itemsCount).toBe(2);
  });
});

/* ---------------------- submitShoppingList ---------------------- */

describe('shopping-lists.service - submitShoppingList', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when name is empty', async () => {
    await expect(submitShoppingList(1, '', [{ recipeId: 1, servings: 2 }])).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when items array is empty', async () => {
    await expect(submitShoppingList(1, 'Ma liste', [])).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when item has invalid recipeId', async () => {
    await expect(submitShoppingList(1, 'Ma liste', [{ recipeId: null, servings: 2 }])).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when item has invalid servings', async () => {
    await expect(submitShoppingList(1, 'Ma liste', [{ recipeId: 1, servings: 0 }])).rejects.toThrow(ValidationError);
  });

  it('creates list and returns summary on valid input', async () => {
    createShoppingList.mockResolvedValue({
      list_id: 5,
      name: 'Ma liste',
      created_at: new Date('2026-01-10'),
      shopping_lists_recipes: [{ recipe_id: 1 }],
    });

    const result = await submitShoppingList(1, '  Ma liste  ', [{ recipeId: 1, servings: 2 }]);

    expect(createShoppingList).toHaveBeenCalledWith(1, 'Ma liste', [{ recipeId: 1, servings: 2 }]);
    expect(result.shoppingListId).toBe(5);
    expect(result.itemsCount).toBe(1);
  });
});

/* ---------------------- removeShoppingList ---------------------- */

describe('shopping-lists.service - removeShoppingList', () => {
  const makeDbList = (overrides = {}) => ({
    list_id: 1,
    name: 'Ma liste',
    user_id: 99,
    created_at: new Date('2026-01-10'),
    shopping_lists_recipes: [],
    ...overrides,
  });

  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when list does not exist', async () => {
    findShoppingListsById.mockResolvedValue(null);
    await expect(removeShoppingList(99, 1)).rejects.toThrow(NotFoundError);
  });

  it('throws ForbiddenError when user does not own the list', async () => {
    findShoppingListsById.mockResolvedValue(makeDbList());
    await expect(removeShoppingList(1, 42)).rejects.toThrow(ForbiddenError);
  });

  it('calls deleteShoppingList when owner deletes', async () => {
    findShoppingListsById.mockResolvedValue(makeDbList());
    deleteShoppingList.mockResolvedValue({});

    await removeShoppingList(1, 99);
    expect(deleteShoppingList).toHaveBeenCalledWith(1);
  });
});

/* ---------------------- fetchActiveShoppingList ---------------------- */

describe('shopping-lists.service - fetchActiveShoppingList', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when no active list exists', async () => {
    findActiveShoppingList.mockResolvedValue(null);
    await expect(fetchActiveShoppingList(1)).rejects.toThrow(NotFoundError);
  });

  it('returns data and updatedAt when active list exists', async () => {
    const updatedAt = new Date('2026-01-15');
    findActiveShoppingList.mockResolvedValue({
      data: { items: [] },
      updated_at: updatedAt,
    });

    const result = await fetchActiveShoppingList(1);

    expect(result.data).toEqual({ items: [] });
    expect(result.updatedAt).toBe(updatedAt);
  });
});

/* ---------------------- submitActiveShoppingList ---------------------- */

describe('shopping-lists.service - submitActiveShoppingList', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when data is missing', async () => {
    await expect(submitActiveShoppingList(1, null)).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when data is not an object', async () => {
    await expect(submitActiveShoppingList(1, 'invalid')).rejects.toThrow(ValidationError);
  });

  it('saves and returns updatedAt', async () => {
    const updatedAt = new Date('2026-01-15');
    saveActiveShoppingList.mockResolvedValue({ updated_at: updatedAt });

    const result = await submitActiveShoppingList(1, { items: [] });

    expect(saveActiveShoppingList).toHaveBeenCalledWith(1, { items: [] });
    expect(result.updatedAt).toBe(updatedAt);
  });
});

/* ---------------------- removeActiveShoppingList ---------------------- */

describe('shopping-lists.service - removeActiveShoppingList', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when no active list exists', async () => {
    findActiveShoppingList.mockResolvedValue(null);
    await expect(removeActiveShoppingList(1)).rejects.toThrow(NotFoundError);
  });

  it('calls deleteActiveShoppingList when list exists', async () => {
    findActiveShoppingList.mockResolvedValue({ data: {}, updated_at: new Date() });
    deleteActiveShoppingList.mockResolvedValue({});

    await removeActiveShoppingList(1);
    expect(deleteActiveShoppingList).toHaveBeenCalledWith(1);
  });
});
