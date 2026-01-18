import { useNavigate } from 'react-router-dom';

/**
 * Custom hook for handling recipe actions per context
 *
 * Routes action handlers based on context (myRecipes, moderation, admin)
 * Handles navigation, deletion, hiding, and other recipe operations
 *
 * @param {string} context - Context where actions are triggered: 'myRecipes' | 'moderation' | 'admin'
 * @returns {object} Object with handleRecipeAction function

 *
 * @example
 * const { handleRecipeAction } = useRecipeActions('myRecipes');
 * <RecipeCard onAction={handleRecipeAction} ... />
 */
const useRecipeActions = (context) => {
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
    } else if (context === 'admin') {
      // TODO: Implement admin actions
      console.warn('Actions à ajouter');
      return;
      // eslint-disable-next-line no-unreachable
      switch (actionLabel) {
        case 'Masquer':
          break;

        default:
          break;
      }
    }
  };
  return { handleRecipeAction };
};

export default useRecipeActions;
