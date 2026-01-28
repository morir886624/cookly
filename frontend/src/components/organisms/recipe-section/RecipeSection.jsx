import CollapsibleSection from '@/components/molecules/collapsible-section/CollapsibleSection';
import styles from './RecipeSection.module.css';
import RecipeCard from '@/components/molecules/recipe-card/RecipeCard';

/**
   * Recipe section organism - collapsible container for recipe cards
   *
   * Displays a list of recipes grouped by status (published, pending, hidden, draft)
   * in a collapsible section with conditional action menus on each card
   *
   * @param {object} props
   * @param {string} props.title - Section title (e.g., 'Publiées', 'En attente', 'Masquées', 'Brouillons')
   * @param {Array} props.recipes - Array of recipe objects to display
   * @param {function} props.handleRecipeAction - Callback: handleRecipeAction(actionLabel, recipeId)
   * @param {number} props.closeSignal - Signal number incremented when details close, triggers popover closure
   * @param {function} props.handleDetailsClose - Callback when CollapsibleSection toggle closes
   * @param {function} props.getRecipeActions - Function to retrieve action array for a recipe:
   * @param {boolean} props.isAdmin
  getRecipeActions(recipe)
   *
   * @returns {JSX.Element} Collapsible section with recipe cards
   */
const RecipeSection = ({
  title,
  recipes,
  handleRecipeAction,
  closeSignal,
  handleDetailsClose,
  getRecipeActions,
  isAdmin,
}) => (
  <CollapsibleSection title={title} count={recipes.length} onClose={handleDetailsClose}>
    {recipes.map((recipe) => (
      <RecipeCard
        actions={getRecipeActions(recipe)}
        hideDetails
        key={recipe.id}
        recipe={recipe}
        onAction={handleRecipeAction}
        onDetailsClose={closeSignal}
        isAdmin={isAdmin}
      />
    ))}
  </CollapsibleSection>
);
export default RecipeSection;
