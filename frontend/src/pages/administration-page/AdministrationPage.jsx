import RecipeSection from '@/components/organisms/recipe-section/RecipeSection';
import styles from './AdministrationPage.module.css';
import { useRecipeStore } from '@/stores/recipeStore';
// import { useReviewStore } from '@/stores/reviewStore';
import { ADMINISTRATION_ACTIONS } from '@/utils/actionsConfig';
import { Settings } from 'lucide-react';
import { useEffect } from 'react';
import useAdministrationActions from '@/hooks/useAdministrationActions';

const AdministrationPage = () => {
  // // // recettes
  const { pendingRecipes, hiddenRecipes, fetchRecipesByStatus } = useRecipeStore();
  const { handleAdminActions: handlePendingActions } = useAdministrationActions('pending');
  const { handleAdminActions: handleHiddenActions } = useAdministrationActions('hidden');

  useEffect(() => {
    fetchRecipesByStatus('pending');
    fetchRecipesByStatus('hidden');
  }, [fetchRecipesByStatus]);

  //handleRecipeAction =
  // liste des actions
  // eslint-disable-next-line jsdoc/require-jsdoc
  const getRecipePendingActions = () => ADMINISTRATION_ACTIONS.recipePending;
  // eslint-disable-next-line jsdoc/require-jsdoc
  const getRecipeHiddenActions = () => ADMINISTRATION_ACTIONS.recipeHidden;
  // eslint-disable-next-line jsdoc/require-jsdoc
  const getReviewActions = () => ADMINISTRATION_ACTIONS.review;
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
