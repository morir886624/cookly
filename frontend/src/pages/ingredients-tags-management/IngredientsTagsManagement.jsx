import Button from '@/components/atoms/button/Button';
import styles from './IngredientsTagsManagement.module.css';
import CollapsibleSection from '@/components/molecules/collapsible-section/CollapsibleSection';
import Filter from '@/components/molecules/filter/Filter';
import IngredientsCards from '@/components/molecules/ingredients-cards/IngredientsCards';
import TagsCards from '@/components/molecules/tags-cards/TagsCards';
import SimpleSearchFilter from '@/components/molecules/simple-search-filter/SimpleSearchFilter';
import useAdminIngredientsAndTags from '@/hooks/useAdminIngredientsAndTags';
import useIngredientsTagsActions from '@/hooks/useIngredientsTagsActions';
import { useEffect, useMemo, useRef, useState } from 'react';
import ConfirmModal from '@/components/molecules/confirm-modal/ConfirmModal';
import FormAdminIngTag from '@/components/molecules/form-admin-ing-tag/FormAdminIngTag';

const IngredientsTagsManagement = () => {
  // Data + Store actions
  const {
    ingredients,
    tags,
    categories,
    units,
    loading,
    error,
    addTag,
    editTag,
    removeTag,
    addIngredient,
    editIngredient,
    removeIngredient,
  } = useAdminIngredientsAndTags();

  // Modal state + action routing
  const {
    formModal,
    deleteModal,
    openCreateModal,
    closeFormModal,
    closeDeleteModal,
    handleEntityActions,
    handleFormSubmit,
    handleDeleteConfirm,
  } = useIngredientsTagsActions();

  // Local filter state
  const [ingredientSearch, setIngredientSearch] = useState('');
  const [tagSearch, setTagSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Use memo for client-side rendering
  const filteredIngredients = useMemo(() => {
    return ingredients.filter((ing) => {
      const matchesSearch = ing.name.toLowerCase().includes(ingredientSearch.toLowerCase());
      const matchesCategory = !categoryFilter || ing.categoryLabel === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [ingredients, ingredientSearch, categoryFilter]);

  const filteredTags = useMemo(() => {
    return tags.filter((tag) => tag.label.toLowerCase().includes(tagSearch.toLowerCase()));
  }, [tags, tagSearch]);

  // Modal refs and useEffects
  const formModalRef = useRef(null);
  const deleteModalRef = useRef(null);

  useEffect(() => {
    if (formModal && formModalRef.current && !formModalRef.current.open) {
      formModalRef.current.showModal();
    }
  }, [formModal]);

  useEffect(() => {
    if (deleteModal && deleteModalRef.current && !deleteModalRef.current.open) {
      deleteModalRef.current.showModal();
    }
  }, [deleteModal]);

  // storeActions object for passing to handleFormSubmit and handleDeleteConfirm
  const storeActions = {
    addTag,
    editTag,
    removeTag,
    addIngredient,
    editIngredient,
    removeIngredient,
  };

  //Early returns
  if (loading) {
    return <p>Chargement</p>;
  }
  if (error) {
    return <p>Erreur: {error}</p>;
  }
  return (
    <div className={styles.ingredientsTagsManagement}>
      <title>Gestion des ingrédients et tags | Cookly</title>
      <h1>Gestion des ingrédients et tags</h1>
      <div className={styles.buttonWrapper}>
        <Button variant="primary" onClick={() => openCreateModal('ingredient')}>
          Ajouter un ingredient
        </Button>
        <Button variant="secondary" onClick={() => openCreateModal('tag')}>
          Ajouter un tag
        </Button>
      </div>

      <CollapsibleSection
        title="Ingrédients"
        count={filteredIngredients.length}
        filters={
          <SimpleSearchFilter
            searchValue={ingredientSearch}
            onSearchChange={setIngredientSearch}
            searchPlaceholder="Rechercher un ingrédient..."
            categoryOptions={categories.map((c) => c.label)}
            categoryValue={categoryFilter}
            onCategoryChange={setCategoryFilter}
          />
        }
      >
        {filteredIngredients.map((ingredient) => (
          <IngredientsCards
            key={ingredient.id}
            ingredient={ingredient}
            onAction={handleEntityActions}
          />
        ))}
      </CollapsibleSection>
      <CollapsibleSection
        title="Labels"
        count={filteredTags.length}
        filters={
          <SimpleSearchFilter
            searchValue={tagSearch}
            onSearchChange={setTagSearch}
            searchPlaceholder="Rechercher un tag..."
          />
        }
      >
        {filteredTags.map((tag) => (
          <TagsCards key={tag.id} tag={tag} onAction={handleEntityActions} />
        ))}
      </CollapsibleSection>

      {/* Form modal (create/edit) */}
      {formModal && (
        <FormAdminIngTag
          ref={formModalRef}
          type={formModal.type}
          mode={formModal.mode}
          entity={formModal.entity}
          categories={categories}
          units={units}
          onSubmit={(formData) => handleFormSubmit(formData, storeActions)}
          onClose={closeFormModal}
        />
      )}

      {/* Delete confirmation modal */}
      {deleteModal && (
        <ConfirmModal
          ref={deleteModalRef}
          title={`Supprimer ${deleteModal.type === 'tag' ? 'ce tag' : 'cet ingrédient'}`}
          message={`Êtes-vous sûr de vouloir supprimer "${
            deleteModal.type === 'tag' ? deleteModal.entity.label : deleteModal.entity.name
          }" ?`}
          onConfirm={() => handleDeleteConfirm(storeActions)}
          onCancel={closeDeleteModal}
          variant="danger"
          confirmText="Supprimer"
        />
      )}
    </div>
  );
};

export default IngredientsTagsManagement;
