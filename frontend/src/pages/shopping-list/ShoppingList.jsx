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
  // const summary = useShoppingListStore((s) => s.summary);
  const toggleItemChecked = useShoppingListStore((s) => s.toggleItemChecked);
  const reinitializeList = useShoppingListStore((s) => s.reinitializeList);
  const summaryText = useShoppingListStore((s) => s.getSummaryText());
  const clearList = useShoppingListStore((s) => s.clearList);

  const recipes = useRecipeStore((s) => s.recipes);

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

  const sessionRecipeCards = recipes.filter((r) => recipeIds.includes(r.id));

  if (!categories || categories.length === 0) {
    return (
      <div className={styles.shoppingList}>
        <PageHeader title="Ma liste de course" subtitle="Aucune recette sélectionnée" />
        <div className={styles.emptyState}>
          <h3>Aucune recette sélectionnée pour le moment.</h3>
          <Button onClick={() => navigate('/')}> Voir les recettes</Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.shoppingList}>
      <PageHeader
        title="Ma liste de course"
        subtitle={summaryText}
        actionButton={{
          text: 'Réinitialiser',
          variant: 'ghost',
          onClick: reinitializeList,
        }}
      />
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
        title={`Recettes utiliées pour le liste`}
        count={sessionRecipeCards.length}
      >
        {sessionRecipeCards.map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </CollapsibleSection>

      <div className={styles.actions}>
        <Button>Enregistrer la liste</Button>
        <Button variant="secondary">Exporter en PDF</Button>
        <Button variant="logout" onClick={clearList}>
          Supprimer la liste
        </Button>
      </div>
    </div>
  );
};

export default ShoppingList;
