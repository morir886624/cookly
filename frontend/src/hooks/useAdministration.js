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
  const [hiddenRecipes, setHiddenRecipes] = useState([]);
  const [hiddenReviewReports, setHiddenReviewReports] = useState([]);
  const [resolvedReports, setResolvedReports] = useState([]);
  const [hiddenRecipeReports, setHiddenRecipeReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [dataPending, dataHidden, dataReports] = await Promise.all([
          fetchRecipesByStatus('pending'),
          fetchRecipesByStatus('hidden'),
          getReports(),
        ]);
        setPendingRecipes(dataPending.recipes);
        setHiddenRecipes(dataHidden.recipes);
        const hiddenReviews = dataReports.reports.filter(
          (r) => r.type === 'review' && r.status === 'hidden'
        );
        setHiddenReviewReports(groupReports(hiddenReviews));
        const hiddenRecipeReports = dataReports.reports.filter(
          (r) => r.type === 'recipe' && r.status === 'hidden'
        );
        const map = {};
        hiddenRecipeReports.forEach((r) => {
          if (!map[r.recipeId]) map[r.recipeId] = [];
          map[r.recipeId].push(r);
        });
        setHiddenRecipeReports(map);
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
        const recipe = pendingRecipes.find((r) => r.id === recipeId);
        setPendingRecipes((prev) => prev.filter((r) => r.id !== recipeId));
        if (newStatus === 'hidden' && recipe) {
          setHiddenRecipes((prev) => [recipe, ...prev]);
        }
      }
      if (status === 'hidden') {
        setHiddenRecipes((prev) => prev.filter((r) => r.id !== recipeId));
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

  const removeHiddenRecipeGroup = (recipeId) => {
    const reports = hiddenRecipeReports[recipeId] ?? [];

    setHiddenRecipes((prev) => prev.filter((r) => r.id !== recipeId));
    setHiddenRecipeReports((prev) => {
      const next = { ...prev };
      delete next[recipeId];
      return next;
    });
    const grouped = groupReports(
      reports.map((r) => ({ ...r, status: 'resolved', resolution: 'restore' }))
    );
    setResolvedReports((prev) => [...grouped, ...prev]);
  };

  return {
    pendingRecipes,
    hiddenRecipes,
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
