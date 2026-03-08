import { useState, useEffect } from 'react';
import { fetchRecipesByStatus, getReports } from '../services/api';
import { toast } from 'react-toastify';
import { statusTranslate } from '@/utils/translation';
import groupReports from '@/utils/groupReports';

/**
 * @returns {object} { recipe, loading, error, updateStatus}
 */
const useAdministration = () => {
  const [pendingRecipes, setPendingRecipes] = useState([]);
  const [hiddenReviewReports, setHiddenReviewReports] = useState([]);
  const [resolvedReports, setResolvedReports] = useState([]);
  const [hiddenRecipeReports, setHiddenRecipeReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [dataPending, dataReports] = await Promise.all([
          fetchRecipesByStatus('pending'),
          getReports(),
        ]);
        setPendingRecipes(dataPending.recipes);
        setHiddenReviewReports(
          groupReports(dataReports.reports.filter((r) => r.type === 'review' && r.status === 'hidden'))
        );
        setHiddenRecipeReports(
          groupReports(dataReports.reports.filter((r) => r.type === 'recipe' && r.status === 'hidden'))
        );
        setResolvedReports(
          groupReports(
            dataReports.reports.filter((r) => r.status === 'resolved' || r.status === 'dismissed')
          )
        );
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  /**
   *
   * @param {number} recipeId   - recipe ID to update
   * @param {string} status     - current status
   * @param {string} newStatus  - new status value
   */
  const updateStatus = async (recipeId, status, newStatus) => {
    try {
      const translatedStatus = statusTranslate(newStatus);
      toast.success(`Recette ${translatedStatus}`);
      if (status === 'pending') {
        setPendingRecipes((prev) => prev.filter((r) => r.id !== recipeId));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const removeReviewGroup = (targetId, resolution = 'restore') => {
    const group = hiddenReviewReports.find((g) => g.targetId === targetId);
    if (!group) return;
    setHiddenReviewReports((prev) => prev.filter((g) => g.targetId !== targetId));
    setResolvedReports((prev) => [
      {
        ...group,
        status: 'resolved',
        reports: group.reports.map((r) => ({ ...r, status: 'resolved', resolution })),
      },
      ...prev,
    ]);
  };

  const removeHiddenRecipeGroup = (targetId) => {
    const group = hiddenRecipeReports.find((g) => g.targetId === targetId);
    if (!group) return;
    setHiddenRecipeReports((prev) => prev.filter((g) => g.targetId !== targetId));
    setResolvedReports((prev) => [
      {
        ...group,
        status: 'resolved',
        reports: group.reports.map((r) => ({ ...r, status: 'resolved', resolution: 'restore' })),
      },
      ...prev,
    ]);
  };

  return {
    pendingRecipes,
    hiddenReviewReports,
    hiddenRecipeReports,
    resolvedReports,
    loading,
    error,
    updateStatus,
    removeReviewGroup,
    removeHiddenRecipeGroup,
  };
};

export default useAdministration;
