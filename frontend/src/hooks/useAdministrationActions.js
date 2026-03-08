import { useNavigate } from 'react-router-dom';
import { resolveReport, updateRecipeStatus } from '../services/api';
import { toast } from 'react-toastify';
/**
 * Hook for Administration management
 * @param {string} context - pendingRecipes, hiddenRecipes, reviews
 * @param {Function} onStatusUpdate
 * @param {Function} onRefuse
 * @param {Function} onGroupRemove
 * @param {Function} hiddenRecipeReports
 * @param {Function} onHiddenRecipeRemove
 * @returns {object} {handleAdminActions}
 */
const useAdministrationActions = (
  context,
  onStatusUpdate,
  onRefuse,
  onGroupRemove,
  hiddenRecipeReports,
  onHiddenRecipeRemove
) => {
  const navigate = useNavigate();
  /**
   * @param {string} actionLabel - Action name from UI
   * @param {number} cardId - ID to act on
   */
  const handleAdminActions = async (actionLabel, cardId) => {
    if (context === 'pending') {
      switch (actionLabel) {
        case 'Voir la recette':
          navigate(`/recipes/${cardId}`);
          break;
        case 'Valider':
          updateRecipeStatus(cardId, 'published');
          if (onStatusUpdate) onStatusUpdate(cardId, context, 'published');
          break;
        case 'Refuser':
          if (onRefuse) onRefuse(cardId);
          break;
        default:
          console.warn(`Action ${actionLabel} not implemented`);
          break;
      }
    }
    if (context === 'hidden') {
      switch (actionLabel) {
        case 'Voir la recette':
          navigate(`/recipes/${cardId}`);
          break;
        case 'Rétablir': {
          const reports = hiddenRecipeReports?.[cardId] ?? [];
          for (const report of reports) {
            await resolveReport(report.reportId, 'recipe', 'restore', { silencedToasts: true });
          }
          if (onHiddenRecipeRemove) onHiddenRecipeRemove(cardId);

          toast.success('Recette rétablie');
          break;
        }

        case 'Supprimer':
          if (import.meta.env.DEV) console.warn('Supprimer ' + cardId);
          break;
        default:
          console.warn(`Action ${actionLabel} not implemented`);
          break;
      }
    }
  };

  const handleAdminReviewAction = async (actionLabel, group) => {
    switch (actionLabel) {
      case 'Voir le contexte':
        navigate(`/recipes/${group.recipeId}`);
        break;
      case 'Rétablir':
        for (const report of group.reports) {
          await resolveReport(report.reportId, 'review', 'restore', { silencedToasts: true });
        }
        if (onGroupRemove) onGroupRemove(group.targetId, 'restore');
        toast.success('Commentaire rétabli');
        break;
      case 'Supprimer':
        for (const report of group.reports) {
          await resolveReport(report.reportId, 'review', 'delete', { silencedToasts: true });
        }
        if (onGroupRemove) onGroupRemove(group.targetId, 'delete');
        toast.success('Commentaire supprimé');
        break;
      default:
        console.warn(`Action ${actionLabel} not implemented`);
        break;
    }
  };

  return {
    handleAdminActions,
    handleAdminReviewAction,
  };
};

export default useAdministrationActions;
