// src/stores/reviewStore.js
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { fetchReviewsByRecipe, createReview } from '../services/api/review.js';
import { toast } from 'react-toastify';

/**
 * Zustand store for managing reviews state
 */
export const useReviewStore = create(
  devtools((set) => ({
    // ---------------------- State ----------------------
    reviewsByRecipe: {}, // { [recipeId]: Review[] }
    loading: false,
    error: null,

    // ---------------------- Actions ----------------------

    fetchReviews: async (recipeId) => {
      if (!recipeId) return;

      set({ loading: true, error: null });

      try {
        const data = await fetchReviewsByRecipe(recipeId);
        const reviews = Array.isArray(data) ? data : (data.reviews ?? []);
        set((state) => ({
          reviewsByRecipe: {
            ...state.reviewsByRecipe,
            [recipeId]: reviews,
          },
          loading: false,
        }));
      } catch (err) {
        set({
          error: err.message || 'Impossible de charger les avis',
          loading: false,
        });
      }
    },

    // eslint-disable-next-line jsdoc/require-jsdoc
    addReview: async (recipeId, review, token) => {
      if (!recipeId || !review || !token) return;
      console.log(review);
      const optimisticReview = {
        ...review,
        id: Date.now(), // temp ID for optimistic display, will be overidden by real one
        recipeId,
        createdAt: new Date().toISOString(),
      };

      // Optimistic update - show review immediately
      set((state) => ({
        reviewsByRecipe: {
          ...state.reviewsByRecipe,
          [recipeId]: [optimisticReview, ...(state.reviewsByRecipe[recipeId] ?? [])],
        },
        error: null,
      }));

      try {
        const response = await createReview(recipeId, review, token);

        // Replace optimistic review with real one from server
        set((state) => ({
          reviewsByRecipe: {
            ...state.reviewsByRecipe,
            [recipeId]: state.reviewsByRecipe[recipeId].map((r) =>
              r.id === optimisticReview.id ? { ...response, id: response.reviewId } : r
            ),
          },
        }));
        toast.success('Avis créé avec succès');
      } catch (err) {
        // Rollback optimistic update on error
        set((state) => ({
          reviewsByRecipe: {
            ...state.reviewsByRecipe,
            [recipeId]: state.reviewsByRecipe[recipeId].filter((r) => r.id !== optimisticReview.id),
          },
          error: err.message || 'Impossible d’ajouter l’avis',
        }));
        toast.error(err.message || "Impossible d'ajouter l'avis");
      }
    },

    // eslint-disable-next-line jsdoc/require-jsdoc
    clearReviews: (recipeId) => {
      if (!recipeId) {
        set({ reviewsByRecipe: {}, error: null });
        return;
      }

      set((state) => {
        const copy = { ...state.reviewsByRecipe };
        delete copy[recipeId];
        return { reviewsByRecipe: copy };
      });
    },

    // eslint-disable-next-line jsdoc/require-jsdoc
    clearError: () => set({ error: null }),
  }))
);

export default useReviewStore;
