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
import { useEffect, useOptimistic, useState } from 'react';
import { toast } from 'react-toastify';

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

  const handleSaveShoppingList = async () => {
    const name = prompt('Nom de la liste') || 'Ma liste';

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

  // if (!categories || categories.length === 0) {
  //   return (
  //     <div className={styles.shoppingList}>
  //       <PageHeader title="Ma liste de course" subtitle="Aucune recette sélectionnée" />
  //       <div className={styles.emptyState}>
  //         <h3>Aucune recette sélectionnée pour le moment.</h3>
  //         <Button onClick={() => navigate('/')}> Voir les recettes</Button>
  //       </div>
  //     </div>
  //   );
  // }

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
                  onClick={() => handleLoadSavedList(list.shoppingListId)}
                >
                  Charger
                </Button>
                <Button
                  variant="logout"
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
          <Button onClick={handleSaveShoppingList}>Enregistrer la liste</Button>
          <Button variant="secondary">Exporter en PDF</Button>
          <Button variant="logout" onClick={clearList}>
            Supprimer la liste
          </Button>
        </div>
      )}
    </div>
  );
};

export default ShoppingList;
