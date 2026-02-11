// stores/reviewStore.js
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import {
  fetchReviewsByRecipe,
  createReview,
  updateReview as updateReviewAPI,
  deleteReview as deleteReviewAPI,
} from '@/services/api/review.js';

import { toast } from 'react-toastify';
import useLoginStore from './loginStore';

export const useReviewStore = create(
  devtools((set, get) => ({
    reviewsByRecipe: {},
    loading: false,
    error: null,

    // -------------------- FETCH --------------------
    fetchReviews: async (recipeId) => {
      if (!recipeId) return;

      set({ loading: true, error: null });

      try {
        const data = await fetchReviewsByRecipe(recipeId);
        const reviews = data?.reviews ?? [];

        set((state) => ({
          reviewsByRecipe: {
            ...state.reviewsByRecipe,
            [recipeId]: reviews,
          },
          loading: false,
        }));
      } catch (err) {
        set({ loading: false, error: err.message });
        toast.error(err.message || 'Impossible de charger les avis');
      }
    },

    // -------------------- ADD --------------------
    addReview: async (recipeId, payload) => {
      if (!recipeId || !payload) return;

      const { user } = useLoginStore.getState();
      if (!user) {
        toast.error('Vous devez être connecté pour laisser un avis');
        return;
      }

      if (
        payload.qualityRating == null &&
        payload.perceivedDifficulty == null &&
        !payload.comment?.trim()
      ) {
        toast.error('Au moins une note, un niveau de difficulté ou un commentaire est requis');
        return;
      }

      const optimisticId = `temp-${Date.now()}`;

      const optimisticReview = {
        reviewId: optimisticId,
        recipeId,
        userId: user.userId,
        qualityRating: payload.qualityRating ?? null,
        perceivedDifficulty: payload.perceivedDifficulty ?? null,
        comment: payload.comment ?? null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        author: {
          authorId: user.userId,
          pseudonyme: user.pseudonyme,
        },
      };

      set((state) => ({
        reviewsByRecipe: {
          ...state.reviewsByRecipe,
          [recipeId]: [optimisticReview, ...(state.reviewsByRecipe[recipeId] ?? [])],
        },
      }));

      try {
        const result = await createReview(recipeId, payload);

        // refresh propre (remplace l'optimistic)
        await get().fetchReviews(recipeId);

        toast.success(result.message || 'Avis créé avec succès');
      } catch (err) {
        set((state) => ({
          reviewsByRecipe: {
            ...state.reviewsByRecipe,
            [recipeId]: state.reviewsByRecipe[recipeId].filter((r) => r.reviewId !== optimisticId),
          },
          error: err.message,
        }));

        toast.error(err.message || "Impossible d'ajouter l'avis");
      }
    },

    // -------------------- UPDATE --------------------
    updateReview: async (reviewId, payload, recipeId) => {
      if (!reviewId || !payload) return;

      const { user } = useLoginStore.getState();
      if (!user) {
        toast.error('Vous devez être connecté pour modifier un avis');
        return;
      }

      if (
        payload.qualityRating == null &&
        payload.perceivedDifficulty == null &&
        !payload.comment?.trim()
      ) {
        toast.error('Au moins une note, un niveau de difficulté ou un commentaire est requis');
        return;
      }

      set({ loading: true, error: null });

      try {
        const result = await updateReviewAPI(reviewId, payload);

        if (recipeId) {
          await get().fetchReviews(recipeId);
        }

        toast.success(result.message || 'Avis modifié avec succès');
      } catch (err) {
        set({ error: err.message });
        toast.error(err.message || "Erreur lors de la modification de l'avis");
      } finally {
        set({ loading: false });
      }
    },

    // -------------------- DELETE --------------------
    deleteReview: async (reviewId, recipeId) => {
      if (!reviewId) return;

      const { user } = useLoginStore.getState();
      if (!user) {
        toast.error('Vous devez être connecté pour supprimer un avis');
        return;
      }

      set({ loading: true, error: null });

      try {
        await deleteReviewAPI(reviewId);
        await get().fetchReviews(recipeId);

        toast.success('Avis supprimé avec succès');
      } catch (err) {
        set({ error: err.message });
        toast.error(err.message || "Erreur lors de la suppression de l'avis");

        if (recipeId) {
          await get().fetchReviews(recipeId);
        }
      } finally {
        set({ loading: false });
      }
    },

    // -------------------- UTILITIES --------------------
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

    getReviewsForRecipe: (recipeId) => {
      return get().reviewsByRecipe[recipeId] ?? [];
    },

    hasUserReviewed: (recipeId, userId) => {
      const reviews = get().reviewsByRecipe[recipeId] ?? [];
      return reviews.some((r) => r.userId === userId);
    },
  }))
);

export default useReviewStore;
