import RecipeSection from '@/components/organisms/recipe-section/RecipeSection';
import styles from './AdministrationPage.module.css';
import useAdministration from '@/hooks/useAdministration';
import { ADMINISTRATION_ACTIONS } from '@/utils/actionsConfig';
import { Settings } from 'lucide-react';
import useAdministrationActions from '@/hooks/useAdministrationActions';

const AdministrationPage = () => {
  // // // recettes
  const { loading, error, pendingRecipes, hiddenRecipes, updateStatus } = useAdministration();
  const { handleAdminActions: handlePendingActions } = useAdministrationActions(
    'pending',
    updateStatus
  );
  const { handleAdminActions: handleHiddenActions } = useAdministrationActions(
    'hidden',
    updateStatus
  );

  // eslint-disable-next-line jsdoc/require-jsdoc
  const getRecipePendingActions = () => ADMINISTRATION_ACTIONS.recipePending;
  // eslint-disable-next-line jsdoc/require-jsdoc
  const getRecipeHiddenActions = () => ADMINISTRATION_ACTIONS.recipeHidden;
  // eslint-disable-next-line jsdoc/require-jsdoc
  const getReviewActions = () => ADMINISTRATION_ACTIONS.review;

  if (loading) return <div>Chargement...</div>;

  if (error) return <div>Erreur...</div>;

  return (
    <div className={styles.adminPage}>
      <div className={styles.heading}>
        <Settings size={48} />
        <h1>Administration</h1>
      </div>
      {/* Recettes à valider */}
      <RecipeSection
        title="Recettes à valider"
        recipes={pendingRecipes}
        getRecipeActions={getRecipePendingActions}
        handleRecipeAction={handlePendingActions}
        isAdmin={true}
        status="pending"
      />
      {/* recettes masquées */}
      <RecipeSection
        title="Recettes masquées"
        recipes={hiddenRecipes}
        getRecipeActions={getRecipeHiddenActions}
        handleRecipeAction={handleHiddenActions}
        isAdmin={true}
      />
      {/* commentaires */}
      <RecipeSection
        title="Commentaires"
        recipes={[]}
        getRecipeActions={getReviewActions}
        isAdmin={true}
      />
    </div>
  );
};

export default AdministrationPage;
