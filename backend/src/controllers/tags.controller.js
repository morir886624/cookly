import { fetchAllTags, submitTag, modifyTag, removeTag } from '../services/tags.service.js';

const getTags = async (req, res) => {
  const tags = await fetchAllTags();
  res.status(200).json({ tags, total: tags.length });
};

const postTag = async (req, res) => {
  const { label } = req.body;
  const tag = await submitTag(label);
  res.status(201).json(tag);
};

const updateTagHandler = async (req, res) => {
  const id = parseInt(req.params.id);
  const { label } = req.body;
  const updatedTag = await modifyTag(id, label);
  res.status(200).json(updatedTag);
};

const deleteTagHandler = async (req, res) => {
  const id = parseInt(req.params.id);
  await removeTag(id);
  res.status(204).send();
};
export { getTags, postTag, updateTagHandler, deleteTagHandler };
