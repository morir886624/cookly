import {
  fetchAllIngredients,
  fetchIngredientsById,
  fetchAllCategories,
  fetchAllUnits,
  submitIngredient,
  modifyIngredient,
  removeIngredient,
} from '../ingredients.service.js';
import {
  findAllIngredients,
  findIngredientById,
  findAllCategories,
  findAllUnits,
  createIngredient,
  updateIngredient,
  countRecipesUsingIngredient,
  deleteIngredient,
} from '../../repositories/ingredients.repository.js';
import { ValidationError, NotFoundError, ConflictError } from '../../utils/errors.js';

jest.mock('../../repositories/ingredients.repository.js');

const mockDbIngredient = {
  ingredient_id: 1,
  name: 'Farine',
  categories: { category_id: 2, label: 'Épicerie' },
  ingredient_units: [
    { units: { unit_id: 1, label: 'g' } },
    { units: { unit_id: 2, label: 'kg' } },
  ],
  _count: { recipe_ingredients: 4 },
};

/* ---------------------- fetchAllIngredients ---------------------- */

describe('ingredients.service - fetchAllIngredients', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when repository returns null', async () => {
    findAllIngredients.mockResolvedValue(null);
    await expect(fetchAllIngredients()).rejects.toThrow(NotFoundError);
  });

  it('returns mapped ingredients with units and recipeCount', async () => {
    findAllIngredients.mockResolvedValue([mockDbIngredient]);

    const result = await fetchAllIngredients();

    expect(result[0].id).toBe(1);
    expect(result[0].name).toBe('Farine');
    expect(result[0].categoryId).toBe(2);
    expect(result[0].categoryLabel).toBe('Épicerie');
    expect(result[0].units).toEqual([
      { id: 1, label: 'g' },
      { id: 2, label: 'kg' },
    ]);
    expect(result[0].recipeCount).toBe(4);
  });
});

/* ---------------------- fetchIngredientsById ---------------------- */

describe('ingredients.service - fetchIngredientsById', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when ingredientId is missing', async () => {
    await expect(fetchIngredientsById(null)).rejects.toThrow(ValidationError);
  });

  it('throws NotFoundError when ingredient does not exist', async () => {
    findIngredientById.mockResolvedValue(null);
    await expect(fetchIngredientsById(99)).rejects.toThrow(NotFoundError);
  });

  it('returns mapped ingredient', async () => {
    findIngredientById.mockResolvedValue(mockDbIngredient);

    const result = await fetchIngredientsById(1);

    expect(result.id).toBe(1);
    expect(result.name).toBe('Farine');
    expect(result.units).toHaveLength(2);
  });
});

/* ---------------------- fetchAllCategories ---------------------- */

describe('ingredients.service - fetchAllCategories', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when repository returns null', async () => {
    findAllCategories.mockResolvedValue(null);
    await expect(fetchAllCategories()).rejects.toThrow(NotFoundError);
  });

  it('returns mapped categories', async () => {
    findAllCategories.mockResolvedValue([{ category_id: 2, label: 'Épicerie' }]);

    const result = await fetchAllCategories();

    expect(result[0].id).toBe(2);
    expect(result[0].label).toBe('Épicerie');
  });
});

/* ---------------------- fetchAllUnits ---------------------- */

describe('ingredients.service - fetchAllUnits', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when repository returns null', async () => {
    findAllUnits.mockResolvedValue(null);
    await expect(fetchAllUnits()).rejects.toThrow(NotFoundError);
  });

  it('returns mapped units', async () => {
    findAllUnits.mockResolvedValue([{ unit_id: 1, label: 'g' }]);

    const result = await fetchAllUnits();

    expect(result[0].id).toBe(1);
    expect(result[0].label).toBe('g');
  });
});

/* ---------------------- submitIngredient ---------------------- */

describe('ingredients.service - submitIngredient', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when name is missing', async () => {
    await expect(submitIngredient('', 2, [1])).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when name exceeds 50 characters', async () => {
    await expect(submitIngredient('a'.repeat(51), 2, [1])).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when categoryId is missing', async () => {
    await expect(submitIngredient('Farine', null, [1])).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when unitIds is empty', async () => {
    await expect(submitIngredient('Farine', 2, [])).rejects.toThrow(ValidationError);
  });

  it('creates ingredient and returns mapped result', async () => {
    createIngredient.mockResolvedValue({ ingredient_id: 5, name: 'Farine' });

    const result = await submitIngredient('  Farine  ', 2, [1, 2]);

    expect(createIngredient).toHaveBeenCalledWith('Farine', 2, [1, 2]);
    expect(result.id).toBe(5);
    expect(result.name).toBe('Farine');
  });
});

/* ---------------------- modifyIngredient ---------------------- */

describe('ingredients.service - modifyIngredient', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when ingredientId is missing', async () => {
    await expect(modifyIngredient(null, 'Farine', 2, [1])).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when name is missing', async () => {
    await expect(modifyIngredient(1, '', 2, [1])).rejects.toThrow(ValidationError);
  });

  it('throws NotFoundError when ingredient does not exist', async () => {
    findIngredientById.mockResolvedValue(null);
    await expect(modifyIngredient(99, 'Farine', 2, [1])).rejects.toThrow(NotFoundError);
  });

  it('calls updateIngredient when valid', async () => {
    findIngredientById.mockResolvedValue(mockDbIngredient);
    updateIngredient.mockResolvedValue({ ingredient_id: 1, name: 'Farine Bio' });

    await modifyIngredient(1, '  Farine Bio  ', 2, [1]);

    expect(updateIngredient).toHaveBeenCalledWith(1, 'Farine Bio', 2, [1]);
  });
});

/* ---------------------- removeIngredient ---------------------- */

describe('ingredients.service - removeIngredient', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when ingredient does not exist', async () => {
    findIngredientById.mockResolvedValue(null);
    await expect(removeIngredient(99)).rejects.toThrow(NotFoundError);
  });

  it('throws ConflictError when ingredient is used in recipes', async () => {
    findIngredientById.mockResolvedValue(mockDbIngredient);
    countRecipesUsingIngredient.mockResolvedValue(2);
    await expect(removeIngredient(1)).rejects.toThrow(ConflictError);
  });

  it('calls deleteIngredient when ingredient is unused', async () => {
    findIngredientById.mockResolvedValue(mockDbIngredient);
    countRecipesUsingIngredient.mockResolvedValue(0);
    deleteIngredient.mockResolvedValue({});

    await removeIngredient(1);
    expect(deleteIngredient).toHaveBeenCalledWith(1);
  });
});
