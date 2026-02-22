import { useState } from 'react';

/**
   * Hook managing modal state and action routing for the admin ingredients/tags page.
   *
   * Handles two modals:
   * - formModal: for creating/editing entities (tags or ingredients)
   * - deleteModal: for confirming entity deletion
   *
   * This hook contains only UI logic (which modal is open, what mode).
   * Actual API calls are delegated to storeActions passed by the page component,
   * keeping this hook decoupled from the Zustand store.
   *
   * Flow:
   * 1. User clicks "Ajouter" → openCreateModal(type) → formModal opens
   * 2. User clicks "Modifier" in ActionsPopover → handleEntityActions routes to edit modal
   * 3. User submits form → handleFormSubmit reads formModal.mode + formModal.type
   *    to decide which store action to call (e.g. addTag, editIngredient)
   * 4. User confirms delete → handleDeleteConfirm reads deleteModal.type
   *    to call removeTag or removeIngredient
   *
   * @returns {object}
   * @property {object|null} formModal - Current form modal state {mode, type, entity} or
  null
   * @property {object|null} deleteModal - Current delete modal state {type, entity} or null
   * @property {Function} openCreateModal - (type: 'ingredient'|'tag') => opens create form
   * @property {Function} closeFormModal - Closes the form modal
   * @property {Function} closeDeleteModal - Closes the delete confirmation modal
   * @property {Function} handleEntityActions - (actionLabel, entity, entityType) => routes
  to edit/delete
   * @property {Function} handleFormSubmit - (formData, storeActions) => calls appropriate
  store action
   * @property {Function} handleDeleteConfirm - (storeActions) => calls removeTag or
  removeIngredient
   */
const useIngredientsTagsActions = () => {
  const [formModal, setFormModal] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);

  const openCreateModal = (type) => {
    setFormModal({ mode: 'create', type, entity: null });
  };

  const closeFormModal = () => {
    setFormModal(null);
  };

  const closeDeleteModal = () => {
    setDeleteModal(null);
  };
  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleEntityActions = (actionLabel, _entityId, entity, entityType) => {
    switch (actionLabel) {
      case 'Modifier':
        setFormModal({ mode: 'edit', type: entityType, entity });
        break;
      case 'Supprimer':
        setDeleteModal({ type: entityType, entity });
        break;
      default:
        break;
    }
  };
  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleFormSubmit = async (formData, storeActions) => {
    const { mode, type, entity } = formModal;
    const { label, name, categoryId, unitIds } = formData;
    const compositeKey = `${mode}${type}`;
    switch (compositeKey) {
      case 'createtag':
        await storeActions.addTag(label);
        break;
      case 'edittag':
        await storeActions.editTag(entity.id, label);
        break;
      case 'createingredient':
        await storeActions.addIngredient(name, categoryId, unitIds);
        break;
      case 'editingredient':
        await storeActions.editIngredient(entity.id, name, categoryId, unitIds);
        break;
      default:
        console.warn(compositeKey, 'not recognized');
        break;
    }
    closeFormModal();
  };
  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleDeleteConfirm = async (storeActions) => {
    const { type, entity } = deleteModal;

    if (type === 'tag') {
      await storeActions.removeTag(entity.id);
    } else if (type === 'ingredient') {
      await storeActions.removeIngredient(entity.id);
    } else {
      if (import.meta.env.DEV) console.error('handleDeleteConfirm:', type, 'not recognized');
      return;
    }
    closeDeleteModal();
  };

  return {
    formModal,
    deleteModal,
    openCreateModal,
    closeFormModal,
    closeDeleteModal,
    handleEntityActions,
    handleFormSubmit,
    handleDeleteConfirm,
  };
};

export default useIngredientsTagsActions;
