import {
  findAllTags,
  findTagById,
  createTag,
  updateTag,
  countRecipesUsingTag,
  deleteTag,
} from '../repositories/tags.repository.js';
import { ConflictError, NotFoundError, ValidationError } from '../utils/errors.js';

const fetchAllTags = async () => {
  const tags = await findAllTags();
  if (!tags) {
    throw new NotFoundError('Impossible de charger les tags');
  }
  return tags.map((t) => {
    return {
      id: t.tag_id,
      label: t.label,
      recipeCount: t._count.recipe_tags,
    };
  });
};

const submitTag = async (label) => {
  if (!label) {
    throw new ValidationError('Le label doit être fournit');
  }
  if (label.length > 50) {
    throw new ValidationError('Le label doit faire moins de 50 caractères');
  }

  const result = await createTag(label);

  return {
    id: result.tag_id,
    label: result.label,
  };
};

const modifyTag = async (tagId, label) => {
  if (!label) {
    throw new ValidationError('Le label doit être fournit');
  }
  if (!tagId) {
    throw new ValidationError("L'ID du tag doit être fournit");
  }
  if (label.length > 50) {
    throw new ValidationError('Le label doit faire moins de 50 caractères');
  }
  const tag = await findTagById(tagId);
  if (!tag) {
    throw new NotFoundError('Impossible de trouver ce tag');
  }
  const result = await updateTag(tagId, label);
  return {
    id: result.tag_id,
    label: result.label,
  };
};

const removeTag = async (tagId) => {
  if (!tagId) {
    throw new ValidationError("L'ID du tag doit être fournit");
  }
  const tag = await findTagById(tagId);
  if (!tag) {
    throw new NotFoundError('Impossible de trouver ce tag');
  }
  const usage = await countRecipesUsingTag(tagId);
  if (usage > 0) {
    throw new ConflictError('Ce tag est utilisé dans des recettes');
  }

  await deleteTag(tagId);
};

export { fetchAllTags, submitTag, modifyTag, removeTag };
