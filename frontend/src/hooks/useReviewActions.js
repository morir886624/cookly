// hooks/useReviewActions.js
import useReviewStore from '@/stores/reviewStore';

// add JSDoc before the function:
// eslint-disable-next-line jsdoc/require-returns
/**
 * Hook exposing review actions from reviewStore
 *
 * @ Function {{ addReview: function, updateReview: function, deleteReview: function }}
 */
export default function useReviewActions() {
  const { addReview, updateReview, deleteReview } = useReviewStore();

  return {
    addReview: (recipeId, data) => addReview(recipeId, data),
    updateReview: (id, data, recipeId) => updateReview(id, data, recipeId),
    deleteReview: (id, recipeId) => deleteReview(id, recipeId),
  };
}
