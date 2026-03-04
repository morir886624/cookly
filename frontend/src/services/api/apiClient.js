import useLoginStore from '@/stores/loginStore';
import { API_URL } from './config';

const tryRefresh = async () => {
  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    return res.ok;
  } catch {
    return false;
  }
};

/**
 * Authenticated fetch wrapper that automatically includes Bearer token
 *
 * @param {string} url - The API endpoint URL
 * @param {object} options - Fetch options (method, body, headers, etc.)
 * @returns {Promise<any>} - Response data
 */
const fetchWithAuth = async (url, options = {}) => {
  // Prepare headers
  const headers = {
    Accept: 'application/json',
    ...options.headers,
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-type'] = 'application/json';
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include',
    });

    // Handle 401 - Invalid/expired token
    if (response.status === 401) {
      const refreshed = await tryRefresh();
      if (refreshed) {
        const retry = await fetch(url, { ...options, headers, credentials: 'include' });
        if (retry.status === 204) return null;
        if (!retry.ok) {
          const errorData = await retry.json();
          const error = new Error(errorData.error?.message || `Erreur ${retry.status}`);
          error.status = retry.status;
          error.isAuthError = false;
          throw error;
        }
        return await retry.json();
      }

      //Refresh failed - Expire session
      const { logoutUser } = useLoginStore.getState();
      logoutUser();

      let message = 'Votre session a expiré';
      try {
        const errorData = await response.json();
        message = errorData.error?.message || message;
      } catch {
        // If parsing fails, use fallback
      }

      const error = new Error(message);
      error.isAuthError = true;
      error.status = 401;
      window.location.href = '/login?sessionExpired=true';
      throw error;
    }

    // Handle other errors - Using backend message
    if (!response.ok) {
      const errorData = await response.json();
      const error = new Error(errorData.error?.message || `Erreur ${response.status}`);
      error.status = response.status;
      error.isAuthError = false;
      throw error;
    }
    if (response.status === 204) return null;
    // Parse and return successful message
    return await response.json();
  } catch (error) {
    // Re-throw if already formatted
    if (error.isAuthError !== undefined || error.status) {
      throw error;
    }

    // Network error (fetch failed entirely)
    if (import.meta.env.DEV) console.error('Network Error:', error);
    const networkError = new Error('Erreur de connexion au serveur');
    networkError.isAuthError = false;
    throw networkError;
  }
};

export default fetchWithAuth;
