import { updateRecipeStatus } from "../services/api";
/**
 * Hook for Administration management
 * @param {String} context - pendingRecipes, hiddenRecipes, reviews
 * @param {Function} onStatusUpdate
 * @returns {object} {handleAdminActions}
 */
const useAdministrationActions = (context, onStatusUpdate) => {
  /**
   * @param {string} actionLabel - Action name from UI
   * @param {number} cardId - ID to act on
   */
  const handleAdminActions = (actionLabel, cardId) => {
    if (context === 'pending'){
      switch (actionLabel) {
        case 'Voir la recette':
          console.log('Voir la recette ' + cardId);
          break;
        case 'Valider':
          updateRecipeStatus(cardId, 'published')
          if (onStatusUpdate) onStatusUpdate(cardId, context,'published')
          break;
        case 'Refuser':
          console.log('Refuser ' + cardId);
          break;
        default:
          console.warn(`Action ${actionLabel} not implemented`);
          break;
      }
    }
    if (context === 'hidden'){
      switch (actionLabel) {
        case 'Voir la recette':
          console.log('Voir la recette ' + cardId);
          break;
        case 'Rétablir':
          updateRecipeStatus(cardId, 'published')
          if (onStatusUpdate) onStatusUpdate(cardId, context,'published')
          break;
        case 'Supprimer':
          console.log('Supprimer ' + cardId);
          break;
        default:
          console.warn(`Action ${actionLabel} not implemented`);
          break;
      }
    }
  };
  return {
    handleAdminActions,
  };
};

export default useAdministrationActions;