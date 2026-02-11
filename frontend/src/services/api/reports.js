// frontend/src/services/api/reports.js
import { toast } from 'react-toastify';
import { API_URL } from './config';
import fetchWithAuth from './apiClient';

/**
 * Submit a report for a recipe or comment
 *
 * @param {string} type - 'recipe' | 'review'
 * @param {number} targetId - recipe ID or review ID
 * @param {object} report - Report with reason and optionnal details
 * @param {number} authorId  - Author id for ownership check and traceability
 * @returns {Promise<object>}
 */
const submitReport = async (type, targetId, report, authorId) => {
  const endpoint =
    type === 'recipe' ? `/recipes/${targetId}/report` : `/reviews/${targetId}/report`;

  const payload = {
    reason: report.reason,
    details: report.details,
    authorId,
  };
  try {
    const data = await fetchWithAuth(`${API_URL}${endpoint}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    toast.success('Signalement envoyé avec succès');
    return data;
  } catch (error) {
    // Auth errors: apiClient already showed toast, don't duplicate
    // Other errors: show toast here
    if (!error.isAuthError || !error.status) {
      toast.error(error.message || 'Erreur lors du signalement');
    }
    return null;
  }
};

export { submitReport };
