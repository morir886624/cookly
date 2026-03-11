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
import ShoppingListPdf from '@/components/organisms/shopping-list-pdf/ShoppingListPdf';
import {
  deleteShoppingList,
  fetchCategories,
  fetchRecipeById,
  fetchShoppingListById,
  fetchUserShoppingLists,
  saveShoppingList,
  validateRecipeRefs,
} from '@/services/api';
import useLoginStore from '@/stores/loginStore';
import { useEffect, useOptimistic, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import useFormControl from '@/hooks/useFormControl';
import { maxLength, noDuplicate, required } from '@/utils/validators';
import ConfirmModal from '@/components/molecules/confirm-modal/ConfirmModal';
import FormGroup from '@/components/molecules/form-group/FormGroup';
import { DateTime } from 'luxon';
import { pdf } from '@react-pdf/renderer';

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
  const summary = useShoppingListStore((s) => s.summary);

  const { generateListFromSessionRecipes } = useShoppingListStore.getState();

  // Saved list display (while logged in)
  const [savedLists, setSavedLists] = useState([]);

  // Login check
  const isAuthenticated = useLoginStore((s) => s.isAuthenticated);

  // Modale refs
  const saveListModalRef = useRef(null);
  const loadWarningModalRef = useRef(null);
  const deleteWarningModalRef = useRef(null);
  const staleRefsModalRef = useRef(null);

  // Toast ref
  const staleToastIdRef = useRef(null);

  // Stale lists management
  const [pendingStaleList, setPendingStaleList] = useState(null);
  const [hasOrphanedRefs, setHasOrphanedRefs] = useState(false);

  // Form control set up for save modal
  const { values, errors, touched, handleChange, handleBlur, reset } = useFormControl(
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
  //   const name = prompt('Veuillez choisir un nom');
  //   const created = await saveShoppingList(name, recipeReferences);
  // };

  // Version 2 avec rechargement
  // const handleSaveShoppingList = async () => {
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
    let toastId;
    toastId = toast.warning(
      <div className="custom-toast">
        <span>Liste supprimée</span>
        <Button
          variant="ghost"
          onClick={() => {
            cancelled = true;
            setSavedLists((prev) => [...prev, removedList]);
            toast.dismiss(toastId);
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

  const loadAndGenerate = async (items, listName) => {
    // Get full recipes
    const sessionRecipes = await Promise.all(
      items.map(async (item) => {
        const recipe = await fetchRecipeById(item.recipeId);
        return { recipe, portions: item.servings };
      })
    );
    // Get categories
    const categoriesData = await fetchCategories();
    // Regenerate
    generateListFromSessionRecipes(sessionRecipes, categoriesData);
    toast.success(`Liste "${listName}" chargée`, { toastId: 'shopping-list-action' });
  };

  const handleLoadSavedList = async (listId) => {
    try {
      // Get shopping list details
      const list = await fetchShoppingListById(listId);

      if (list.hasStaleRefs) {
        const deletedItems = list.items.filter((i) => i.status === 'deleted');
        const modifiedItems = list.items.filter((i) => i.status === 'modified');
        const loadableItems = list.items.filter((i) => i.status !== 'deleted');

        if (loadableItems.length === 0) {
          toast.error(
            <div className="custom-toast">
              <span>Toutes les recettes de cette liste ont été supprimées.</span>
              <Button variant="ghost" onClick={() => handleDeleteSavedList(listId, list.name)}>
                Supprimer la liste
              </Button>
            </div>
          );
          return;
        }

        setPendingStaleList({
          listId,
          name: list.name,
          deletedItems,
          modifiedItems,
          loadableItems,
        });
        staleRefsModalRef.current?.showModal();
        return;
      }
      await loadAndGenerate(list.items, list.name);
    } catch {
      toast.error('Erreur lors du chargement de la liste');
    }
  };

  const handleStaleLoadAndSave = async () => {
    if (!pendingStaleList) return;
    const { listId, name, loadableItems } = pendingStaleList;
    try {
      await loadAndGenerate(loadableItems, name);
      await deleteShoppingList(listId, name, true);
      const refs = loadableItems.map((i) => ({ recipeId: i.recipeId, servings: i.servings }));
      const created = await saveShoppingList(name, refs);
      if (created) {
        setSavedLists((prev) => [created, ...prev.filter((l) => l.shoppingListId !== listId)]);
      }
      toast.update('shopping-list-action', {
        render: `Liste ${name} "chargée" et mise à jour`,
        autoClose: 5000,
      });
    } catch {
      toast.error('Erreur lors du chargement de la liste');
    }
    setPendingStaleList(null);
  };

  const handleStaleLoadOnly = async () => {
    if (!pendingStaleList) return;
    const { name, deletedItems, modifiedItems, loadableItems } = pendingStaleList;
    try {
      await loadAndGenerate(loadableItems, name);
      if (deletedItems.length > 0 || modifiedItems.length > 0) {
        toast.warning(
          "Liste chargée sans modifications, la liste des recettes utilisées n'est plus à jour.",
          { autoClose: 8000 }
        );
      }
    } catch {
      toast.error('Erreur lors du chargement de la liste');
    }
    setPendingStaleList(null);
  };

  const handleRecalculate = async (deletedIds) => {
    toast.dismiss(staleToastIdRef.current);
    const { recipeReferences: refs } = useShoppingListStore.getState();
    const loadableRefs = refs.filter((r) => !deletedIds.includes(r.recipeId));
    await loadAndGenerate(loadableRefs, 'active');
    setHasOrphanedRefs(false);
  };

  const handleExportPDF = async () => {
    const today = DateTime.now().toFormat('dd/MM/yyyy');
    const fileDate = DateTime.now().toFormat('yyyy-MM-dd');

    const blob = await pdf(
      <ShoppingListPdf
        categories={categories}
        summary={summary}
        recipes={sessionRecipeCards}
        date={today}
      />
    ).toBlob();

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `liste-de-courses-cookly-${fileDate}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (!isAuthenticated) return;

    const init = async () => {
      const listData = await fetchUserShoppingLists();
      if (listData) setSavedLists(listData);
      // Get active list info and resolves conflicts
      await hydrateFromServer();

      const { recipeReferences: refs, summary: freshSummary } = useShoppingListStore.getState();
      if (refs.length === 0 || !freshSummary.lastUpdated) return;

      const result = await validateRecipeRefs(
        refs.map((r) => ({ recipeId: r.recipeId, snapshotUpdatedAt: freshSummary.lastUpdated }))
      );
      if (!result) return;

      if (result.deleted.length > 0 || result.modified.length > 0) {
        setHasOrphanedRefs(true);
        staleRefsModalRef.current = toast.warning(
          <div className="custom-toast">
            <span>
              Liste active avec références obsolètes
              {result.deleted.length > 0 && ` · ${result.deleted.length} supprimée(s)`}
              {result.modified.length > 0 && ` · ${result.modified.length} modifiée(s)`}
            </span>
            <Button variant="ghost" onClick={() => handleRecalculate(result.deleted)}>
              Recalculer
            </Button>
          </div>,
          { autoClose: false, closeOnClick: false }
        );
      }
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  return (
    <div className={styles.shoppingList}>
      <title>Liste de courses | Cookly</title>
      <meta name="description" content="Gérez votre liste de courses consolidée à partir de vos recettes de batch cooking." />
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
          <div className={styles.saveAction}>
            <Button onClick={openSaveModal} disabled={hasOrphanedRefs || !isAuthenticated}>
              Enregistrer la liste
            </Button>
            {hasOrphanedRefs && (
              <small className={styles.saveWarning}>
                Recalculez la liste pour pouvoir la sauvegarder.
              </small>
            )}
            {!isAuthenticated && (
              <small className={styles.saveWarning}>
                Connectez-vous ou créez un compte pour pouvoir enregistrer la liste{' '}
              </small>
            )}
          </div>
          <Button variant="secondary" onClick={handleExportPDF}>
            Exporter en PDF
          </Button>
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
      />

      {/* Stale refs */}
      <ConfirmModal
        ref={staleRefsModalRef}
        title="Cette liste contient des références obsolètes"
        onConfirm={handleStaleLoadAndSave}
        onCancel={() => setPendingStaleList(null)}
        confirmText="Charger et mettre à jour"
        secondaryAction={{ text: 'Charger sans sauvegarder', onClick: handleStaleLoadOnly }}
      >
        {pendingStaleList?.deletedItems.length > 0 && (
          <p>
            Recettes supprimée(s) :{' '}
            <strong>{pendingStaleList.deletedItems.map((i) => i.recipeTitle).join(', ')}</strong>
          </p>
        )}
        {pendingStaleList?.modifiedItems.length > 0 && (
          <p>
            Recettes modifiée(s) :{' '}
            <strong>{pendingStaleList.modifiedItems.map((i) => i.recipeTitle).join(', ')}</strong>
          </p>
        )}
      </ConfirmModal>
    </div>
  );
};

export default ShoppingList;
