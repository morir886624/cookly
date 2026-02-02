import { useState, useEffect } from 'react';
import { fetchRecipesByStatus } from '../services/api';
import { toast } from 'react-toastify';
import { statusTranslate } from '@/utils/translation';

/**
 * @returns {object} { recipe, loading, error, updateStatus}
 */
const useAdministration = () => {
  const [pendingRecipes, setPendingRecipes] = useState([]);
  const [hiddenRecipes, setHiddenRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadRecipes = async () => {
      setLoading(true);
      try {
        const dataPending = await fetchRecipesByStatus('pending');
        const dataHidden = await fetchRecipesByStatus('hidden');

        setPendingRecipes(dataPending.recipes);
        setHiddenRecipes(dataHidden.recipes);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadRecipes();
  }, []);

  /**
   * 
   * @param {number} recipeId   - recipe ID to update
   * @param {string} status     - current status
   * @param {string} newStatus  - new status value
   */
  const updateStatus = async (recipeId, status, newStatus) => {
    try {
      const translatedStatus = statusTranslate(status, newStatus)
      toast.success(`Recette ${translatedStatus}`);
      if(status === 'pending'){
        setPendingRecipes((prev) =>  prev.filter((r) => r.id !== recipeId));
      }
      if(status === 'hidden'){
        setHiddenRecipes((prev) =>  prev.filter((r) => r.id !== recipeId));
      }
    } catch (err) {
      setError(err.message)
    }
  }
  return {
    pendingRecipes,
    hiddenRecipes,
    loading,
    error,
    updateStatus,
  }
}

export default useAdministration;