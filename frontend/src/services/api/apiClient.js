import useLoginStore from '@/stores/loginStore';
import { API_URL } from './config';

let isRefreshing = false;
let waitingQueue = [];

const flushQueue = (success) => {
  waitingQueue.forEach((p) => {
    success ? p.resolve() : p.reject(new Error('Session expirée'));
  });
  waitingQueue = [];
};

const doRefresh = () =>
  fetch(`${API_URL}/auth/refresh`, { method: 'POST', credentials: 'include' })
    .then((res) => res.ok)
    .catch(() => false);

const handleResponse = async (response) => {
  if (response.status === 204) return null;
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const error = new Error(errorData.error?.message || `Erreur ${response.status}`);
    error.status = response.status;
    error.isAuthError = false;
    throw error;
  }
  return response.json();
};

/**
 * Authenticated fetch wrapper with automatic token refresh and request queuing.
 * Cookies are handled by the browser — no token injection needed.
 *
 * On 401: the first caller triggers a token refresh and takes a lock.
 * Concurrent callers suspend and queue until the refresh resolves,
 * then all retry their original request in one coordinated wave.
 *
 * On refresh failure: queued callers are rejected, session is cleared,
 * and the user is redirected to /login — unless `silent: true` is passed,
 * in which case the function just throws (used by initAuth on page load).
 *
 * @param {string} url
 * @param {object} [options] - Standard fetch options
 * @param {boolean} [options.silent=false] - Suppress redirect on auth failure
 * @returns {Promise<any>} Parsed JSON response, or null for 204
 */
const fetchWithAuth = async (url, options = {}) => {
  const { silent = false, ...fetchOptions } = options;

  const headers = { Accept: 'application/json', ...fetchOptions.headers };
  if (!(fetchOptions.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const attempt = () => fetch(url, { ...fetchOptions, headers, credentials: 'include' });

  let response = await attempt();

  if (response.status !== 401) {
    // Not 401, let handleResponse deal with it (success or other error)
    return handleResponse(response);
  }

  // isRefreshing is false → first caller to hit 401, skip the queue
  if (isRefreshing) {
    // On second try, capture promise into waitingQueue that'll either throw an error
    // or get flushed on resolution
    await new Promise((resolve, reject) => waitingQueue.push({ resolve, reject }));
    response = await attempt();
    return handleResponse(response);
  }

  // Get straight here on first 401 try, go the api/auth/refresh route
  isRefreshing = true;
  const refreshed = await doRefresh();
  isRefreshing = false;

  if (refreshed) {
    // Wake up queued callers so they can retry with the new cookie
    flushQueue(true);
    response = await attempt();
    // Attempt should return 200 and data, or error
    return handleResponse(response);
  }

  // Nothing worked flushQueue returns an error
  flushQueue(false);

  if (!silent) {
    useLoginStore.getState().logoutUser();
    window.location.href = '/login?sessionExpired=true';
  }

  const error = new Error('Votre session a expiré');
  error.isAuthError = true;
  error.status = 401;
  throw error;
};

export default fetchWithAuth;
