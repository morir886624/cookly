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

    toast.success(data.message || 'Signalement envoyé avec succès');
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

const getReports = async ({ type, status, reporter } = {}) => {
  try {
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (status) params.append('status', status);
    if (reporter) params.append('reporter', reporter);

    const query = params.toString() ? `?${params.toString()}` : '';
    const data = await fetchWithAuth(`${API_URL}/reports${query}`);

    return data;
  } catch (error) {
    if (!error.isAuthError) {
      if (import.meta.env.DEV) console.error('getReports error:', error);
    }
    // Rehtrow for UI feedback
    throw error;
  }
};

const getReportById = async (reportId, type) => {
  try {
    const data = await fetchWithAuth(`${API_URL}/reports/${reportId}?type=${type}`);
    return data;
  } catch (error) {
    if (!error.isAuthError) {
      if (import.meta.env.DEV) console.error('getReportById error:', error);
    }
    // Rehtrow for UI feedback
    throw error;
  }
};

const validateReport = async (reportId, type, action, { silencedToasts = false } = {}) => {
  try {
    const data = await fetchWithAuth(`${API_URL}/reports/${reportId}/validate?type=${type}`, {
      method: 'PATCH',
      body: JSON.stringify({ action }),
    });
    if (!silencedToasts) toast.success('Signalement traité');
    return data;
  } catch (error) {
    if (!error.isAuthError) {
      if (import.meta.env.DEV) console.error('validateReport error:', error);
    }
    if (!silencedToasts) toast.error(error.message || 'Erreur lors du traitement');
    return null;
  }
};

const resolveReport = async (reportId, type, action, { silencedToasts = false } = {}) => {
  try {
    const data = await fetchWithAuth(`${API_URL}/reports/${reportId}/resolve?type=${type}`, {
      method: 'PATCH',
      body: JSON.stringify({ action }),
    });
    if (!silencedToasts) toast.success('Signalement résolu');
    return data;
  } catch (error) {
    if (!error.isAuthError) {
      if (import.meta.env.DEV) console.error('resolveReport error:', error);
    }
    if (!silencedToasts) toast.error(error.message || 'Erreur lors de la résolution');
    return null;
  }
};

export { submitReport, getReports, getReportById, validateReport, resolveReport };
