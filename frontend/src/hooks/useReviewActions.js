// hooks/useReviewActions.js
import useReviewStore from '@/stores/reviewStore';

export default function useReviewActions() {
  const { addReview, updateReview, deleteReview } = useReviewStore();

  return {
    addReview: (recipeId, data) => addReview(recipeId, data),
    updateReview: (id, data, recipeId) => updateReview(id, data, recipeId),
    deleteReview: (id, recipeId) => deleteReview(id, recipeId),
  };
}
