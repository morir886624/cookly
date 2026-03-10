import { softDeleteRecipeService, validateRecipeRefs } from '../recipes.service.js';
import {
  findRecipeById,
  findRecipesByIds,
  archiveRecipe,
} from '../../repositories/recipes.repository.js';
import { NotFoundError } from '../../utils/errors.js';

jest.mock('../../repositories/recipes.repository.js');

describe('recipes.service - softDeleteRecipe', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls archiveRecipe when recipe exists and user is owner', async () => {
    findRecipeById.mockResolvedValue({ recipe_id: 1, user_id: 5 });
    archiveRecipe.mockResolvedValue({});

    await softDeleteRecipeService(1, { userId: 5, role: 'user' });

    expect(archiveRecipe).toHaveBeenCalledWith(1);
  });

  it('throws NotFoundError when recipe does not exist', async () => {
    findRecipeById.mockResolvedValue(null);

    await expect(softDeleteRecipeService(1)).rejects.toThrow(NotFoundError);
  });
});

describe('recipes.service - validateRecipeRefs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns all valid when no recipes are deleted or modified', async () => {
    findRecipesByIds.mockResolvedValue([
      { recipe_id: 1, deleted_at: null, updated_at: new Date('2026-01-01') },
      { recipe_id: 2, deleted_at: null, updated_at: new Date('2026-01-01') },
    ]);

    const result = await validateRecipeRefs([
      { recipeId: 1, snapshotUpdatedAt: '2026-02-01' },
      { recipeId: 2, snapshotUpdatedAt: '2026-02-01' },
    ]);

    expect(result).toEqual({ valid: [1, 2], deleted: [], modified: [] });
  });

  it('returns deleted when recipe has deleted_at set', async () => {
    findRecipesByIds.mockResolvedValue([
      { recipe_id: 1, deleted_at: new Date('2026-02-01'), updated_at: new Date('2026-01-01') },
    ]);

    const result = await validateRecipeRefs([{ recipeId: 1, snapshotUpdatedAt: '2026-02-01' }]);

    expect(result).toEqual({ valid: [], deleted: [1], modified: [] });
  });

  it('returns modified when recipe updated_at is after snapshotUpdatedAt', async () => {
    findRecipesByIds.mockResolvedValue([
      { recipe_id: 1, deleted_at: null, updated_at: new Date('2026-03-01') },
    ]);

    const result = await validateRecipeRefs([{ recipeId: 1, snapshotUpdatedAt: '2026-01-01' }]);

    expect(result).toEqual({ valid: [], deleted: [], modified: [1] });
  });

  it('treats a missing recipe as deleted', async () => {
    findRecipesByIds.mockResolvedValue([]);

    const result = await validateRecipeRefs([{ recipeId: 99, snapshotUpdatedAt: '2026-01-01' }]);

    expect(result).toEqual({ valid: [], deleted: [99], modified: [] });
  });
});
