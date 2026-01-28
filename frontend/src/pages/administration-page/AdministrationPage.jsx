import RecipeSection from '@/components/organisms/recipe-section/RecipeSection';
import styles from './AdministrationPage.module.css';
import { useRecipeStore } from '@/stores/recipeStore';
// import { useReviewStore } from '@/stores/reviewStore';
import { ADMINISTRATION_ACTIONS } from '@/utils/actionsConfig';
import { Settings } from 'lucide-react';
import { useEffect } from 'react';

const AdministrationPage = () => {
  // // // recettes
  // const { pendingRecipes, fetchRecipesByStatus } = useRecipeStore();
  // useEffect(() => {
  //   fetchRecipesByStatus('pending');
  // }, [fetchRecipesByStatus]);
  // console.log(pendingRecipes)

  const { recipes, fetchPublishedRecipes } = useRecipeStore();
  useEffect(() => {
    fetchPublishedRecipes();
  }, [fetchPublishedRecipes]);
  console.log(recipes);
  //handleRecipeAction =
  // liste des actions
  const getRecipePendingActions = () => ADMINISTRATION_ACTIONS.recipePending;
  const getRecipeHiddenActions = () => ADMINISTRATION_ACTIONS.recipeHidden;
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
        recipes={recipes}
        getRecipeActions={getRecipePendingActions}
        isAdmin={true}
        status="pending"
      />
      {/* recettes masquées */}
      <RecipeSection
        title="Recettes masquées"
        recipes={[]}
        getRecipeActions={getRecipeHiddenActions}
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
