
// src/stores/reviewStore.js
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { fetchReviewsByRecipe, createReview } from '../services/api/review.js';

/**
 * Zustand store for managing reviews state
 */
export const useReviewStore = create(
  devtools((set, get) => ({
    // ---------------------- State ----------------------
    reviewsByRecipe: {}, // { [recipeId]: Review[] }
    loading: false,
    error: null,

    // ---------------------- Actions ----------------------

    /**
     * Fetch reviews for a given recipe
     */
    fetchReviews: async (recipeId) => {
      if (!recipeId) return;

      set({ loading: true, error: null });

      try {
        const data = await fetchReviewsByRecipe(recipeId);
        const reviews = Array.isArray(data) ? data : (data.reviews ?? []);


        const normalized = reviews.map((r) => ({
          ...r,
          id: Number(r.id),
          recipeId: Number(r.recipeId),
          rating: Number(r.rating),
          difficulty: Number(r.difficulty),
          author: {
            id: r.author?.id,
            pseudonyme:
              r.author?.pseudonyme ??
              `${r.author?.name ?? ''} ${r.author?.surname ?? ''}`.trim(),
          },
        }));


        set((state) => ({
          reviewsByRecipe: {
            ...state.reviewsByRecipe,
            [recipeId]: normalized,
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

    /**
     * Add a review with optimistic UI update
     */
    addReview: async (recipeId, review) => {
      if (!recipeId || !review) return;

      const state = get();

      const alreadyReviewed =
        state.reviewsByRecipe[recipeId]?.some(
          (r) => r.author?.id === review.author?.id
        );

      if (alreadyReviewed) {
        set({ error: 'Vous avez déjà donné un avis sur cette recette' });
        return;
      }

      const optimisticReview = {
        ...review,
        id: Date.now(), // temp ID
        recipeId,
        createdAt: new Date().toISOString(),
      };

      set((state) => ({
        reviewsByRecipe: {
          ...state.reviewsByRecipe,
          [recipeId]: [
            optimisticReview,
            ...(state.reviewsByRecipe[recipeId] ?? []),
          ],
        },
      }));

      try {
        const saved = await createReview(recipeId, review);

        set((state) => ({
          reviewsByRecipe: {
            ...state.reviewsByRecipe,
            [recipeId]: state.reviewsByRecipe[recipeId].map((r) =>
              r.id === optimisticReview.id ? saved : r
            ),
          },
        }));
      } catch (err) {
        set((state) => ({
          reviewsByRecipe: {
            ...state.reviewsByRecipe,
            [recipeId]: state.reviewsByRecipe[recipeId].filter(
              (r) => r.id !== optimisticReview.id
            ),
          },
          error: err.message || 'Impossible d’ajouter l’avis',
        }));
      }
    },

    /**
     * Clear reviews
     */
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

    clearError: () => set({ error: null }),
  }))
);
