import useLoginStore from '@/stores/loginStore';
import { toast } from 'react-toastify';
/**
 * Authenticated fetch wrapper that automatically includes Bearer token
 *
 * @param {string} url - The API endpoint URL
 * @param {object} options - Fetch options (method, body, headers, etc.)
 * @param {boolean} requiresAuth - Whether this endpoint requires authentication
 * @param {string} tokenOverride - Optional token to use instead of store token
 * @returns {Promise<any>} - Response data
 */
const fetchWithAuth = async (url, options = {}, requiresAuth = true, tokenOverride = null) => {
  // Get token from store or use override (for login flow)
  const token = tokenOverride || useLoginStore.getState().token;

  // If auth required but no token, throw error
  if (requiresAuth && !token) {
    const error = new Error('Vous devez être connectés pour réaliser cette action');
    error.isAuthError = true;
    throw error;
  }

  // Prepare headers
  const headers = {
    Accept: 'application/json',
    ...options.headers,
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    // Handle 401 - Invalid/expired token
    if (response.status === 401) {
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
      // toast.error(message, { toastId: 'session-expired' });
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
