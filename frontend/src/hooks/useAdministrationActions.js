import { useNavigate } from 'react-router-dom';
import { updateRecipeStatus } from '../services/api';
/**
 * Hook for Administration management
 * @param {string} context - pendingRecipes, hiddenRecipes, reviews
 * @param {Function} onStatusUpdate
 * @returns {object} {handleAdminActions}
 */
const useAdministrationActions = (context, onStatusUpdate) => {
  const navigate = useNavigate();
  /**
   * @param {string} actionLabel - Action name from UI
   * @param {number} cardId - ID to act on
   */
  const handleAdminActions = (actionLabel, cardId) => {
    if (context === 'pending') {
      switch (actionLabel) {
        case 'Voir la recette':
          navigate(`/recipe/${cardId}`);
          if (import.meta.env.DEV) console.warn('Voir la recette ' + cardId);
          break;
        case 'Valider':
          updateRecipeStatus(cardId, 'published');
          if (onStatusUpdate) onStatusUpdate(cardId, context, 'published');
          break;
        case 'Refuser':
          if (import.meta.env.DEV) console.warn('Refuser ' + cardId);
          break;
        default:
          console.warn(`Action ${actionLabel} not implemented`);
          break;
      }
    }
    if (context === 'hidden') {
      switch (actionLabel) {
        case 'Voir la recette':
          if (import.meta.env.DEV) console.warn('Voir la recette ' + cardId);
          break;
        case 'Rétablir':
          updateRecipeStatus(cardId, 'published');
          if (onStatusUpdate) onStatusUpdate(cardId, context, 'published');
          break;
        case 'Supprimer':
          if (import.meta.env.DEV) console.warn('Supprimer ' + cardId);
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
