import PageHeader from '@/components/molecules/page-header/PageHeader';
import styles from './ShoppingList.module.css';
import Button from '@/components/atoms/button/Button';
import { useNavigate } from 'react-router-dom';
import useShoppingListStore from '@/stores/shoppingListStore';
import IngredientListItem from '@/components/atoms/ingredient-list-item/IngredientListItem';
import { Triangle } from 'lucide-react';
import CollapsibleSection from '@/components/molecules/collapsible-section/CollapsibleSection';
import RecipeCard from '@/components/molecules/recipe-card/RecipeCard';
import { useRecipeStore } from '@/stores/recipeStore';
import {
  deleteShoppingList,
  fetchCategories,
  fetchRecipeById,
  fetchShoppingListById,
  fetchUserShoppingLists,
  saveShoppingList,
} from '@/services/api';
import useLoginStore from '@/stores/loginStore';
import { useEffect, useOptimistic, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import useFormControl from '@/hooks/useFormControl';
import { maxLength, noDuplicate, required } from '@/utils/validators';
import ConfirmModal from '@/components/molecules/confirm-modal/ConfirmModal';
import FormGroup from '@/components/molecules/form-group/FormGroup';

/**
 * ShoppingList Page - Display consolidated shopping list
 *
 * Shows ingredients grouped by category, consolidated from selected recipes.
 * Users can check off items as they shop.
 *
 * @component
 * @returns {JSX.Element} Shopping list with collapsible categories
 */
const ShoppingList = () => {
  const navigate = useNavigate();

  const categories = useShoppingListStore((s) => s.categories);
  const recipeReferences = useShoppingListStore((s) => s.recipeReferences);
  const toggleItemChecked = useShoppingListStore((s) => s.toggleItemChecked);
  const reinitializeList = useShoppingListStore((s) => s.reinitializeList);
  const summaryText = useShoppingListStore((s) => s.getSummaryText());
  const clearList = useShoppingListStore((s) => s.clearList);
  const hydrateFromServer = useShoppingListStore((s) => s.hydrateFromServer);

  const { generateListFromSessionRecipes } = useShoppingListStore.getState();

  // Saved list display (while logged in)
  const [savedLists, setSavedLists] = useState([]);

  // Login check
  const isAuthenticated = useLoginStore((s) => s.isAuthenticated);

  // Modale refs
  const saveListModalRef = useRef(null);
  const loadWarningModalRef = useRef(null);
  const deleteWarningModalRef = useRef(null);

  // Form control set up for save modal
  const { values, errors, touched, handleChange, handleBlur, handleSubmit, reset } = useFormControl(
    { listName: '' },
    {
      listName: [
        required('Le nom est requis'),
        maxLength(100),
        noDuplicate(
          savedLists.map((l) => l.name),
          'Ce nom est déjà utilisé'
        ),
      ],
    }
  );

  // Pending load
  const [pendingLoadListId, setPendingLoadListId] = useState(null);

  const recipeIds = [];
  categories.forEach((cat) => {
    cat.items.forEach((item) => {
      item.sources.forEach((source) => {
        if (!recipeIds.includes(source.recipeId)) {
          recipeIds.push(source.recipeId);
        }
      });
    });
  });

  // Getting recipes for Session recipe cards
  const recipes = useRecipeStore((s) => s.recipes);
  const sessionRecipeCards = recipes.filter((r) => recipeIds.includes(r.id));

  // Lists management

  // Version 1 simple
  // const handleSaveShoppingList = async () => {
  //   // TODO: modale... ?
  //   const name = prompt('Veuillez choisir un nom');
  //   const created = await saveShoppingList(name, recipeReferences);
  //   console.log(created);
  // };

  // Version 2 avec rechargement
  // const handleSaveShoppingList = async () => {
  //   // TODO: modale... ?
  //   const name = prompt('Veuillez choisir un nom');
  //   const created = await saveShoppingList(name, recipeReferences);
  //   if (created) {
  //     setSavedLists((prev) => [created, ...prev]);
  //   }
  // };

  // Version 3 Optimistic
  const [optimisticLists, addOptimisticList] = useOptimistic(savedLists, (current, newList) => [
    newList,
    ...current,
  ]);

  const openSaveModal = () => {
    // reset comes from useFormControl
    reset();
    saveListModalRef.current?.showModal();
  };

  const handleSaveConfirm = async () => {
    //values comes from useFormControl
    const name = values.listName.trim();

    // Show immediately in UI
    addOptimisticList({
      name,
      shoppingListId: 'temp',
      createdAt: new Date().toISOString(),
      itemsCount: recipeReferences.length,
    });

    const created = await saveShoppingList(name, recipeReferences);
    if (created) {
      setSavedLists((prev) => [created, ...prev]);
    }
  };

  const requestLoadSavedList = (listId) => {
    if (categories.length > 0) {
      setPendingLoadListId(listId);
      loadWarningModalRef.current?.showModal();
    } else handleLoadSavedList(listId);
  };

  const confirmLoadSavedList = () => {
    if (pendingLoadListId) {
      handleLoadSavedList(pendingLoadListId);
      setPendingLoadListId(null);
    }
  };

  const requestClearList = () => {
    deleteWarningModalRef.current?.showModal();
  };

  // values and errors from useFormControl
  const isSaveDisabled = !values.listName.trim() || !!errors.listName;

  const handleDeleteSavedList = async (listId, name) => {
    const removedList = savedLists.find((l) => l.shoppingListId === listId);
    setSavedLists((prev) => prev.filter((l) => l.shoppingListId !== listId));

    let cancelled = false;
    toast.warning(
      <div className="custom-toast">
        <span>Liste supprimée</span>
        <Button
          variant="ghost"
          onClick={() => {
            cancelled = true;
            setSavedLists((prev) => [...prev, removedList]);
          }}
        >
          Annuler
        </Button>
      </div>,
      {
        autoClose: 5000,
        onClose: async () => {
          if (!cancelled) {
            await deleteShoppingList(listId, name);
          }
        },
      }
    );
  };

  const handleLoadSavedList = async (listId) => {
    try {
      // Get shopping list details
      const list = await fetchShoppingListById(listId);

      // Get full recipes
      const sesssionRecipes = await Promise.all(
        list.items.map(async (item) => {
          const recipe = await fetchRecipeById(item.recipeId);
          return { recipe, portions: item.servings };
        })
      );
      // Get categories
      const categories = await fetchCategories();

      // Regenerate
      generateListFromSessionRecipes(sesssionRecipes, categories);
      toast.success(`Liste ${list.name} chargée`);
    } catch {
      toast.error('Erreur lors du chargement de la liste');
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;

    const loadSavedLists = async () => {
      const data = await fetchUserShoppingLists();
      if (data) {
        setSavedLists(data);
      }
    };
    loadSavedLists();
    hydrateFromServer();
  }, [isAuthenticated]);

  return (
    <div className={styles.shoppingList}>
      <PageHeader
        title="Ma liste de course"
        subtitle={
          summaryText ||
          'Pas de liste générée. Sélectionnez de recettes pour préparer une session, ou utilisez vos listes sauvegardées'
        }
        actionButton={
          categories.length > 0
            ? {
                text: 'Réinitialiser',
                variant: 'ghost',
                onClick: reinitializeList,
              }
            : {
                text: 'Voir les recettes',
                variant: 'primary',
                onClick: () => navigate('/'),
              }
        }
      />
      {categories.length > 0 && (
        <>
          <div className={styles.listContainer}>
            {categories.map((category) => {
              return (
                <details key={category.categoryId} open>
                  <summary className={styles.categorySummary}>
                    <h3>
                      {category.label} ({category.checkedCount}/{category.totalCount})
                    </h3>
                    <Triangle />
                  </summary>
                  <ul className={styles.ingredientsList}>
                    {category.items.map((item) => (
                      <IngredientListItem
                        key={item.id}
                        name={item.name}
                        quantity={item.totalQuantity}
                        unit={item.unit}
                        showCheckbox={true}
                        isChecked={item.isChecked}
                        onCheck={() => toggleItemChecked(item.id)}
                      />
                    ))}
                  </ul>
                </details>
              );
            })}
          </div>

          <CollapsibleSection
            title={`Recettes utilisées pour la liste`}
            count={sessionRecipeCards.length}
          >
            {sessionRecipeCards.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </CollapsibleSection>
        </>
      )}

      {isAuthenticated && optimisticLists.length > 0 && (
        <CollapsibleSection
          className={styles.savedListsList}
          title="Mes listes sauvegardées"
          count={optimisticLists.length}
        >
          {optimisticLists.map((list) => (
            <div key={list.shoppingListId} className={styles.savedListsCard}>
              <div>
                <h3>{list.name}</h3>
                <p>Crée le {new Date(list.createdAt).toLocaleDateString('fr-FR')}</p>
                <p>
                  {list.itemsCount} recette{list.itemsCount > 1 ? 's' : ''}
                </p>
              </div>
              <div className={styles.buttonWrapper}>
                <Button
                  variant="secondary"
                  onClick={() => requestLoadSavedList(list.shoppingListId)}
                >
                  Charger
                </Button>
                <Button
                  variant="danger"
                  onClick={() => handleDeleteSavedList(list.shoppingListId, list.name)}
                >
                  Supprimer
                </Button>
              </div>
            </div>
          ))}
        </CollapsibleSection>
      )}

      {categories.length > 0 && (
        <div className={styles.actions}>
          <Button onClick={openSaveModal}>Enregistrer la liste</Button>
          <Button variant="secondary">Exporter en PDF</Button>
          <Button variant="danger" onClick={requestClearList}>
            Supprimer la liste
          </Button>
        </div>
      )}

      {/* Modals */}
      {/* Save */}
      <ConfirmModal
        ref={saveListModalRef}
        title="Enregistrer la liste"
        message="Choisissez un nom pour votre liste de courses"
        onConfirm={handleSaveConfirm}
        onCancel={() => {}}
        confirmText="Enregistrer"
        disabledButton={isSaveDisabled}
      >
        <FormGroup
          id="listName"
          label="Nom de la liste"
          value={values.listName}
          onChange={handleChange}
          onBlur={handleBlur}
          error={touched.listName ? errors.listName : undefined}
        />
      </ConfirmModal>

      {/* Load */}
      <ConfirmModal
        ref={loadWarningModalRef}
        title="Remplacer la liste active ?"
        message="La liste actuelle sera remplacée. Les modifications non enregistrées seront perdues."
        onConfirm={confirmLoadSavedList}
        onCancel={() => setPendingLoadListId(null)}
        confirmText="Remplacer"
        variant="danger"
      />

      {/* Delete */}
      <ConfirmModal
        ref={deleteWarningModalRef}
        title="Supprimer la liste active ?"
        message="La liste actuelle sera supprimée. Cette action est irréversible."
        onConfirm={clearList}
        onCancel={() => {}}
        confirmText="Supprimer"
        variant="danger"
      ></ConfirmModal>
    </div>
  );
};

export default ShoppingList;
