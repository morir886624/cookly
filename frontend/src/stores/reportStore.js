// import { create } from 'zustand';
// import { toast } from 'react-toastify';

// /**
//  * Zustand store for managing report submissions.
//  *
//  * Handles report sending, loading state and user feedback.
//  *
//  * @module useReportStore
//  */
// export const useReportStore = create((set) => ({
//   /** Indicates whether a report is currently being sent */
//   isLoading: false,

//   /**
//    * Sends a report to the backend API.
//    *
//    * @async
//    * @function sendReport
//    *
//    * @param {Object} payload - Report payload.
//    * @param {'recette'|'commentaire'} payload.type - Type de contenu signalé.
//    * @param {number|string} payload.recipeId - ID du contenu signalé.
//    * @param {number|string} payload.userId - ID de l’utilisateur.
//    * @param {string} payload.reason - Motif du signalement.
//    * @param {string} payload.details - Détails optionnels.
//    * @param {string} payload.createdAt - Date ISO de création.
//    *
//    * @returns {Promise<void>}
//    */
//   sendReport: async (payload) => {
//     set({ isLoading: true });

//     try {
//       const response = await fetch('/api/signalements', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(payload)
//       });

//       if (!response.ok) {
//         throw new Error('Erreur serveur');
//       }

//       toast.success('Signalement envoyé avec succès !');
//     } catch (error) {
//       console.error(error);
//       toast.error('Une erreur est survenue, veuillez réessayer.');
//     } finally {
//       set({ isLoading: false });
//     }
//   }
// }));
