import { getReports } from '@/services/api';
import { useEffect, useState } from 'react';

/**                             
   * Moderation dashboard state — fetches and categorizes all reports                                    
   *                                                                                                   
   * Splits reports into 4 buckets:                                                                    
   * - recipeReports / commentReports: pending reports grouped by target (for modo action)             
   * - myPendingReports: reports this modo validated (hidden), awaiting admin decision
   * - myResolvedReports: flat list of dismissed/resolved reports
   *
   * @returns {object} Moderation state and actions
   * @property {object[]} recipeReports - Grouped pending recipe reports
   * @property {object[]} commentReports - Grouped pending comment reports
   * @property {object[]} myPendingReports - Grouped hidden reports (awaiting admin)
   * @property {object[]} myResolvedReports - Flat dismissed/resolved reports
   * @property {function} removeGroup - Moves a group from pending to myPending
   * @property {function} cancelPendingGroup - Moves a group from myPending to myResolved
   * @property {boolean} loading
   * @property {string|null} error
   *
   * @example
   * const {
   *   recipeReports,    // [{ targetId, type, title, reportCount, reports: [], motifs: [{ reason, count
  }] }]
   *   commentReports,   // same shape as recipeReports
   *   myPendingReports, // same grouped shape, status 'hidden'
   *   myResolvedReports,// flat: [{ reportId, type, reason, status, recipes, reviews }]
   *   removeGroup,      // removeGroup(targetId, 'recipe', 'hidden')
   *   cancelPendingGroup,// cancelPendingGroup(targetId)
   *   loading,
   *   error,
   * } = useModeration();
   * 
   * @see {@link useModerationActions} for action handling that consumes removeGroup/cancelPendingGroup  
   * @see {@link ReportCard} for the component that renders grouped report data                        
   * @requires {@link getReports} from @/services/api                                                    
   */
const useModeration = () => {
  const [recipeReports, setRecipeReports] = useState([]);
  const [commentReports, setCommentReports] = useState([]);
  const [myPendingReports, setMyPendingReports] = useState([]);
  const [myResolvedReports, setMyResolvedReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadReports = async () => {
      setLoading(true);
      try {
        const data = await getReports();

        const pendingRecipesReports = data.reports.filter(
          (r) => r.type === 'recipe' && r.status === 'pending'
        );
        const pendingCommentsReports = data.reports.filter(
          (r) => r.type === 'review' && r.status === 'pending'
        );
        setRecipeReports(groupReports(pendingRecipesReports));
        setCommentReports(groupReports(pendingCommentsReports));

        // Hidden reports means reports that triggered a recipe status change to hidden
        const hiddenReports = data.reports.filter((r) => r.status === 'hidden');
        setMyPendingReports(groupReports(hiddenReports));
        setMyResolvedReports(
          data.reports.filter((r) => r.status === 'dismissed' || r.status === 'resolved')
        );
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    loadReports();
  }, []);

  const removeGroup = (targetId, type, newStatus) => {
    const source = type === 'recipe' ? recipeReports : commentReports;
    const setter = type === 'recipe' ? setRecipeReports : setCommentReports;

    const treatedGroup = source.find((g) => g.targetId === targetId);
    if (!treatedGroup) return;

    setter((prev) => prev.filter((g) => g.targetId !== targetId));

    setMyPendingReports((prev) => [
      {
        ...treatedGroup,
        status: newStatus,
      },
      ...prev,
    ]);
  };

  const groupReports = (reports) => {
    const grouped = {};
    reports.forEach((r) => {
      const key = r.type === 'recipe' ? r.recipeId : r.reviews?.reviewsId;
      if (!grouped[key]) {
        grouped[key] = {
          targetId: key,
          type: r.type,
          title: r.type === 'recipe' ? r.recipes?.title : r.reviews.commentText,
          reportCount: 0,
          reports: [],
        };
      }
      grouped[key].reportCount++;
      grouped[key].reports.push(r);
    });

    return Object.values(grouped).map((group) => {
      const motifCounts = {};
      group.reports.forEach((r) => {
        motifCounts[r.reason] = (motifCounts[r.reason] || 0) + 1;
      });

      group.motifs = Object.entries(motifCounts).map(([reason, count]) => ({
        reason,
        count,
      }));
      return group;
    });
  };

  const cancelPendingGroup = (targetId) => {
    const group = myPendingReports.find((g) => g.targetId === targetId);
    if (!group) return;

    setMyPendingReports((prev) => prev.filter((g) => g.targetId !== targetId));

    setMyResolvedReports((prev) => [
      ...group.reports.map((r) => ({ ...r, status: 'dismissed' })),
      ...prev,
    ]);
  };

  return {
    recipeReports,
    commentReports,
    myPendingReports,
    myResolvedReports,
    cancelPendingGroup,
    loading,
    error,
    removeGroup,
  };
};

export default useModeration;
