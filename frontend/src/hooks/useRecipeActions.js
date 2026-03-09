import { useNavigate } from 'react-router-dom';
import { deleteRecipe } from '@/services/api';
import { useMyRecipesStore } from '@/stores/recipeStore';

/**                                                                                               
   * Custom hook for handling recipe actions per context
   *
   * Routes action handlers based on context (myRecipes, moderation, adminHome)
   * Handles navigation, deletion, hiding, and other recipe operations
   *
   * @param {string} context - Context where actions are triggered: 'myRecipes' | 'moderation' |
  'admin'
   * @param {object} [callbacks] - Optional callbacks for specific actions
   * @param {function} [callbacks.onBadgeAction] - Called with recipeId when badge action is triggered
   * @returns {object} Object with handleRecipeAction function
   */
const useRecipeActions = (context, { onBadgeAction } = {}) => {
  const navigate = useNavigate();
  const removeRecipe = useMyRecipesStore((state) => state.removeRecipe);
  // TODO: implement when store is ready
  // const hideRecipe = useRecipeStore((state) => state.hideRecipe);

  const handleRecipeAction = async (actionLabel, recipeId) => {
    if (context === 'myRecipes') {
      switch (actionLabel) {
        case 'Continuer':
          navigate(`/recipes/${recipeId}/edit`);
          break;
        case 'Corriger':
          navigate(`/recipes/${recipeId}/edit`);
          break;
        case 'Voir la recette':
          navigate(`/recipes/${recipeId}`);
          break;
        case 'Supprimer':
          await deleteRecipe(recipeId);
          removeRecipe(recipeId);
          break;
        case 'Modifier':
          navigate(`/recipes/${recipeId}/edit`);
          removeRecipe(recipeId);
          break;
        default:
          if (import.meta.env.DEV) console.warn(`Action ${actionLabel} non implémentée`);
          break;
      }
    } else if (context === 'moderation') {
      switch (actionLabel) {
        case 'Masquer':
          // TODO: wire up store
          // hideRecipe(recipeId);
          console.warn('Masquer recipe (funciton to wire up):', recipeId);
          break;
        case 'Signaler':
          // TODO: wire up store
          // openReportModal(recipeId);
          console.warn('Signaler recipe (funciton to wire up):', recipeId);
          break;
        default:
          break;
      }
    } else if (context === 'adminHome') {
      if (actionLabel === 'Voir la recette') {
        navigate(`/recipes/${recipeId}`);
      } else if (onBadgeAction) {
        onBadgeAction(recipeId);
      }
    }
  };
  return { handleRecipeAction };
};

export default useRecipeActions;
