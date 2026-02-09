import { useNavigate } from 'react-router-dom';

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
  // TODO: implement when store is ready
  // const deleteRecipe = useRecipeStore((state) => state.deleteRecipe);
  // const hideRecipe = useRecipeStore((state) => state.hideRecipe);

  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleRecipeAction = (actionLabel, recipeId) => {
    if (context === 'myRecipes') {
      switch (actionLabel) {
        case 'Continuer':
          navigate(`/recipes/${recipeId}/edit`);
          break;
        case 'Modifier':
          navigate(`/recipes/${recipeId}/edit`);
          break;
        case 'Voir la recette':
          navigate(`/recipes/${recipeId}`);
          break;
        case 'Supprimer':
          // TODO: Add delete recipe call to store when is ready
          // deleteRecipe(recipeId);
          console.warn('Delete recipe (funciton to wire up):', recipeId);
          break;
        default:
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
