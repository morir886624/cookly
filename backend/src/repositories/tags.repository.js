import { prisma } from '../config/database';

const findAllTags = async () => {
  return prisma.tags.findMany({
    include: { _count: { select: { recipe_tags: true } } },
    orderBy: { label: 'asc' },
  });
};
const findTagById = async (tagId) => {
  return prisma.tags.findUnique({
    where: { tag_id: tagId },
  });
};
const createTag = async (label) => {
  return prisma.tags.create({
    data: { label },
  });
};
const updateTag = async (tagId, label) => {
  return prisma.tags.update({
    where: { tag_id: tagId },
    data: { label },
  });
};
const countRecipesUsingTag = async (tagId) => {
  return prisma.recipe_tags.count({ where: { tag_id: tagId } });
};
const deleteTag = async (tagId) => {
  return prisma.tags.delete({ where: { tag_id: tagId } });
};

export { findAllTags, findTagById, createTag, updateTag, countRecipesUsingTag, deleteTag };
