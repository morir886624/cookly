// frontend/src/services/api/reports.js
import { toast } from 'react-toastify';
import { API_URL } from './config';

/**
 * Submit a report for a recipe or comment
 *
 * @param {string} type - 'recipe' | 'review'
 * @param {number} targetId - recipe ID or review ID
 * @param {object} report - Report with reason and optionnal details
 * @param {string} token  - JWT token for authentication
 * @param {number} authorId  - Author id for ownership check and traceability
 * @returns {Promise<object>}
 */
const submitReport = async (type, targetId, report, token, authorId) => {
  const endpoint =
    type === 'recipe' ? `/recipes/${targetId}/report` : `/reviews/${targetId}/report`;

  const payload = {
    reason: report.reason,
    details: report.details,
    authorId,
  };
  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      const errorMessage = errorData.error?.message || 'Erreur lors du signalement';
      toast.error(errorMessage);
      return;
    }

    const data = await response.json();
    toast.success('Signalement envoyé avec succès !');
    return data;
  } catch (error) {
    toast.error(error.message || 'Erreur lors du signalement');
  }
};

export { submitReport };
