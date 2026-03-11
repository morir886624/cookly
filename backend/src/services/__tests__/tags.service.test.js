import { fetchAllTags, submitTag, modifyTag, removeTag } from '../tags.service.js';
import {
  findAllTags,
  findTagById,
  createTag,
  updateTag,
  countRecipesUsingTag,
  deleteTag,
} from '../../repositories/tags.repository.js';
import { ValidationError, NotFoundError, ConflictError } from '../../utils/errors.js';

jest.mock('../../repositories/tags.repository.js');

/* ---------------------- fetchAllTags ---------------------- */

describe('tags.service - fetchAllTags', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundError when repository returns null', async () => {
    findAllTags.mockResolvedValue(null);
    await expect(fetchAllTags()).rejects.toThrow(NotFoundError);
  });

  it('returns mapped tags with recipeCount', async () => {
    findAllTags.mockResolvedValue([
      { tag_id: 1, label: 'Végétarien', _count: { recipe_tags: 5 } },
      { tag_id: 2, label: 'Rapide', _count: { recipe_tags: 0 } },
    ]);

    const result = await fetchAllTags();

    expect(result[0].id).toBe(1);
    expect(result[0].label).toBe('Végétarien');
    expect(result[0].recipeCount).toBe(5);
    expect(result[1].recipeCount).toBe(0);
  });
});

/* ---------------------- submitTag ---------------------- */

describe('tags.service - submitTag', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when label is missing', async () => {
    await expect(submitTag('')).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when label exceeds 50 characters', async () => {
    await expect(submitTag('a'.repeat(51))).rejects.toThrow(ValidationError);
  });

  it('creates tag and returns mapped result', async () => {
    createTag.mockResolvedValue({ tag_id: 3, label: 'Épicé' });

    const result = await submitTag('Épicé');

    expect(createTag).toHaveBeenCalledWith('Épicé');
    expect(result.id).toBe(3);
    expect(result.label).toBe('Épicé');
  });
});

/* ---------------------- modifyTag ---------------------- */

describe('tags.service - modifyTag', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when label is missing', async () => {
    await expect(modifyTag(1, '')).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when tagId is missing', async () => {
    await expect(modifyTag(null, 'Nouveau')).rejects.toThrow(ValidationError);
  });

  it('throws ValidationError when label exceeds 50 characters', async () => {
    await expect(modifyTag(1, 'a'.repeat(51))).rejects.toThrow(ValidationError);
  });

  it('throws NotFoundError when tag does not exist', async () => {
    findTagById.mockResolvedValue(null);
    await expect(modifyTag(99, 'Nouveau')).rejects.toThrow(NotFoundError);
  });

  it('updates tag and returns mapped result', async () => {
    findTagById.mockResolvedValue({ tag_id: 1, label: 'Ancien' });
    updateTag.mockResolvedValue({ tag_id: 1, label: 'Nouveau' });

    const result = await modifyTag(1, 'Nouveau');

    expect(updateTag).toHaveBeenCalledWith(1, 'Nouveau');
    expect(result.label).toBe('Nouveau');
  });
});

/* ---------------------- removeTag ---------------------- */

describe('tags.service - removeTag', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ValidationError when tagId is missing', async () => {
    await expect(removeTag(null)).rejects.toThrow(ValidationError);
  });

  it('throws NotFoundError when tag does not exist', async () => {
    findTagById.mockResolvedValue(null);
    await expect(removeTag(99)).rejects.toThrow(NotFoundError);
  });

  it('throws ConflictError when tag is used in recipes', async () => {
    findTagById.mockResolvedValue({ tag_id: 1, label: 'Épicé' });
    countRecipesUsingTag.mockResolvedValue(3);
    await expect(removeTag(1)).rejects.toThrow(ConflictError);
  });

  it('calls deleteTag when tag is unused', async () => {
    findTagById.mockResolvedValue({ tag_id: 1, label: 'Épicé' });
    countRecipesUsingTag.mockResolvedValue(0);
    deleteTag.mockResolvedValue({});

    await removeTag(1);
    expect(deleteTag).toHaveBeenCalledWith(1);
  });
});
