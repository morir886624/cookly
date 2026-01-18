/**
 * Maps recipe status ID (from API) to status string (for actions config)
 *
 * @enum {number}
 */
export const STATUS_ID_MAP = {
  1: 'draft', // Brouillon
  2: 'pending', // En attente de validation
  3: 'published', // Publiée
  4: 'hidden', // Masquée
};

/**
 * Convert statusId (number) to status string
 *
 * @param {number} statusId - Recipe status ID from API
 * @returns {string} Status string key for RECIPE_ACTIONS
 *
 * @example
 * getStatusString(3) // returns 'published'
 */
export const getStatusString = (statusId) => STATUS_ID_MAP[statusId] || undefined;
