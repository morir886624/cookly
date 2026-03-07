import { validateReport } from '@/services/api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

/**
 * Action handler for moderation — maps action labels to API calls + state updates
 *
 * Handles: 'Voir la recette', 'Masquer', 'Rejeter', 'Annuler le signalement'
 * Batch-validates all reports in a group with silenced toasts, then shows one manual toast
 *
 * @param {function} removeGroup - From useModeration, moves group from pending to myPending
 * @param {function} cancelPendingGroup - From useModeration, moves group from myPending to myResolved
 * @returns {{ handleModeratorAction: Function }} Action dispatcher
 *
 * @example
 * const { handleModeratorAction } = useModerationActions(removeGroup, cancelPendingGroup);
 *
 * // Called by ReportCard via ActionsPopover:
 * handleModeratorAction('Masquer', group);
 * // → validates each report in group.reports via API
 * // → calls removeGroup(targetId, type, 'hidden')
 * // → shows one toast
 * @see {@link useModeration} for the state this hook mutates via removeGroup/cancelPendingGroup
 * @requires {@link validateReport} from @/services/api
 * @requires react-router-dom#useNavigate
 * @requires react-toastify#toast
 */
const useModerationActions = (removeGroup, cancelPendingGroup) => {
  const navigate = useNavigate();
  const handleModeratorAction = async (actionLabel, group) => {
    switch (actionLabel) {
      case 'Voir la recette':
        navigate(`/recipes/${group.targetId}`);
        break;
      case 'Voir le contexte':
        navigate(`/recipes/${group.recipeId}`);
        break;
      case 'Masquer':
        for (const report of group.reports) {
          await validateReport(report.reportId, group.type, 'hide', { silencedToasts: true });
        }
        // Function passed as an argument of useModerationAction in Moderation.jsx
        removeGroup(group.targetId, group.type, 'hidden');
        toast.success('Signalement traité');
        break;
      case 'Rejeter':
        for (const report of group.reports) {
          await validateReport(report.reportId, group.type, 'dismiss', { silencedToasts: true });
        }
        removeGroup(group.targetId, group.type, 'dismissed');
        toast.success('Signalement traité');
        break;
      case 'Annuler le signalement':
        for (const report of group.reports) {
          await validateReport(report.reportId, group.type, 'dismiss', { silencedToasts: true });
        }
        cancelPendingGroup(group.targetId);
        toast.success('Signalement annulé');
        break;
      default:
        console.warn(`Action ${actionLabel} non implémentée`);
        break;
    }
  };
  return {
    handleModeratorAction,
  };
};

export default useModerationActions;
