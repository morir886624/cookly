import PageHeader from '@/components/molecules/page-header/PageHeader';
import styles from './Session.module.css';
import { useNavigate } from 'react-router-dom';
import SessionRecipeCard from '@/components/molecules/recipe-card/SessionRecipeCard';
import { useSessionStore } from '@/stores/sessionStore';
import { toast } from 'react-toastify';
import Button from '@/components/atoms/button/Button';
import { fetchCategories } from '@/services/api';
import useShoppingListStore from '@/stores/shoppingListStore';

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
  const clearSession = useSessionStore((s) => s.clearSession);

  const handlePortionChange = (recipeId, newPortion) => {
    updateSessionRecipePortions(recipeId, newPortion);
  };

  const handleRemoveRecipe = (recipeId) => {
    const removedRecipe = sessionRecipes.find((item) => item.recipeId === recipeId);
    removeRecipeFromSession(recipeId);

    toast.info(
      <div className="custom-toast">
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
      </div>,
      { autoClose: 5000 }
    );
  };

  const handleGenerateList = async () => {
    try {
      const categories = await fetchCategories();
      const { generateListFromSessionRecipes } = useShoppingListStore.getState();

      if (!categories || categories.length === 0) {
        toast.error('Impossible de charger les catégories');
        return;
      }
      generateListFromSessionRecipes(sessionRecipes, categories);

      const { items } = useShoppingListStore.getState();
      if (!items || items.length === 0) {
        toast.error('Aucun ingrédient trouvé dans les recettes sélectionnées');
        return;
      }

      finalizeSession();
      clearSession();
      navigate('/shopping-list');
      toast.success('Liste générée !');
    } catch (err) {
      toast.error('Erreur: ' + err.message);
    }
  };

  const totalPortions = sessionRecipes.reduce((sum, item) => sum + item.portions, 0);

  return (
    <div className={styles.session}>
      <title>Ma session | Cookly</title>
      <meta name="description" content="Organisez votre session de batch cooking : sélectionnez vos recettes et planifiez votre préparation." />
      <PageHeader
        title="Ma session"
        subtitle={
          sessionRecipes.length === 0
            ? 'Veuillez ajouter de recettes a votre session'
            : `${sessionRecipes.length} recette${sessionRecipes.length > 1 ? 's' : ''} — ${totalPortions} portions total`
        }
        actionButton={
          sessionRecipes.length === 0
            ? {
                text: 'Voir les recettes',
                onClick: () => navigate('/'),
                variant: 'primary',
              }
            : {
                text: 'Générer ma liste',
                onClick: handleGenerateList,
                variant: 'primary',
                disabled: sessionRecipes.length === 0,
              }
        }
      />

      {/* Recipe Cards Grid */}
      {sessionRecipes.length > 0 && (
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
      )}
    </div>
  );
};

export default Session;
