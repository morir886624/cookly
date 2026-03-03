import { fetchShoppingListsById } from '../shopping-lists.service.js';
import { findShoppingListsById } from '../../repositories/shopping-lists.repository.js';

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
});
