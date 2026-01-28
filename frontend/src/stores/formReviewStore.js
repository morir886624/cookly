import { create } from 'zustand';
import { toast } from 'react-toastify';

/**
 * Zustand store for managing reviews submission
 */
export const useReviewStore = create((set) => ({
  /** Loading state */
  isLoading: false,

  /** Error state */
  error: null,

  /**
   * Send review to backend
   *
   * @param {Object} payload
   * @param {number} payload.rating
   * @param {number} payload.difficulty
   * @param {string} payload.comment
   * @param {number|string} payload.recipeId
   */
  sendReview: async (payload) => {
    set({ isLoading: true, error: null });

    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('Erreur serveur');
      }

      toast.success('Merci pour votre avis ! 🎉');
    } catch (error) {
      console.error(error);
      toast.error('Une erreur est survenue, veuillez réessayer.');
      set({ error: error.message });
    } finally {
      set({ isLoading: false });
    }
  }
}));
