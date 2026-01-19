import PageHeader from '@/components/molecules/page-header/PageHeader';
import styles from './Session.module.css';
import { useNavigate } from 'react-router-dom';
import SessionRecipeCard from '@/components/molecules/recipe-card/SessionRecipeCard';
import { useSessionStore } from '@/stores/sessionStore';
import { toast } from 'react-toastify';
import Button from '@/components/atoms/button/Button';

/**
 * Session Page - Shopping session management
 *
 * Displays recipes added to the session with ability to:
 * - Adjust portions per recipe
 * - Remove recipes (with undo via toast)
 * - Generate shopping list (finalize session)
 *
 * Uses sessionStore for state management
 *
 * @component
 * @returns {JSX.Element} Session page with recipe cards grid
 */
const Session = () => {
  const navigate = useNavigate();
  const sessionRecipes = useSessionStore((s) => s.sessionRecipes);
  const updateSessionRecipePortions = useSessionStore((s) => s.updateSessionRecipePortions);
  const removeRecipeFromSession = useSessionStore((s) => s.removeRecipeFromSession);
  const finalizeSession = useSessionStore((s) => s.finalizeSession);
  const addRecipeToSession = useSessionStore((s) => s.addRecipeToSession);

  // eslint-disable-next-line jsdoc/require-jsdoc
  const handlePortionChange = (recipeId, newPortion) => {
    updateSessionRecipePortions(recipeId, newPortion);
  };

  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleRemoveRecipe = (recipeId) => {
    const removedRecipe = sessionRecipes.find((item) => item.recipeId === recipeId);
    removeRecipeFromSession(recipeId);

    toast.info(
      <>
        <span>Recette retirée</span>
        <Button
          variant="ghost"
          onClick={() => {
            if (removedRecipe) {
              addRecipeToSession(removedRecipe.recipe, removedRecipe.portions);
            }
          }}
        >
          Annuler
        </Button>
      </>,
      { autoClose: 5000 }
    );
  };

  const handleGenerateList = () => {
    const success = finalizeSession();
    if (success) {
      navigate('/shopping-list');
    }
  };

  const totalPortions = sessionRecipes.reduce((sum, item) => sum + item.portions, 0);

  return (
    <div className={styles.session}>
      <PageHeader
        title="Ma session"
        subtitle="recettes créées"
        count={sessionRecipes.length}
        actionButton={{
          text: 'Générer ma liste',
          onClick: handleGenerateList,
          variant: 'primary',
        }}
      />
      {/* Session Summary */}
      {sessionRecipes.length > 0 && (
        <div className={styles.summary}>
          <p>
            {sessionRecipes.length} recette{sessionRecipes.length > 1 ? 's' : ''} — {totalPortions}
            portions total
          </p>
        </div>
      )}
      {/* Recipe Cards Grid */}
      {sessionRecipes.length > 0 ? (
        <div className={styles.recipeGrid}>
          {sessionRecipes.map((item) => (
            <SessionRecipeCard
              key={item.recipeId}
              recipe={item.recipe}
              portions={item.portions}
              onPortionChange={(newPortions) => handlePortionChange(item.recipeId, newPortions)}
              onRemove={() => handleRemoveRecipe(item.recipeId)}
            />
          ))}
        </div>
      ) : (
        <p className={styles.emptyState}>
          Aucune recette sélectionnée. Commencez par ajouter une recette.
        </p>
      )}
    </div>
  );
};

export default Session;
