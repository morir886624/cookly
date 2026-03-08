// src/services/auth.js
import { toast } from 'react-toastify';
import fetchWithAuth from './apiClient';
import { API_URL } from './config';

export const loginUser = async ({ email, password }) => {
  // TODO: add taosts here rather than in LoginPage.jsx
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Erreur de la connexion');
    }
  } catch (err) {
    // Log for debugging and rethrow for UI handling
    if (import.meta.env.DEV) console.error('login error:', err);
    throw err;
  }
};

export const getMe = async () => {
  const data = await fetchWithAuth(`${API_URL}/auth/me`, {
    method: 'GET',
  });
  return data;
};

/**
 * Création de compte - Envoie un email de vérification
 *
 * @param {object} root0
 * @param {string} root0.email
 * @param {string} root0.password
 * @returns {Promise<void>}
 */
export const register = async ({ email, password }) => {
  try {
    // Create user and send verification email
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email,
        password: password,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Impossible de créer le compte !');
    }

    const user = await response.json();
    toast.success(`Un email de vérification a été envoyé à ${email}. Vérifiez votre boîte mail.`, {
      autoClose: false,
    });
    return {
      userId: user.userId,
      email: user.email,
      pseudonyme: user.pseudonyme,
      message: user.message,
    };
  } catch (err) {
    // Log for debugging and rethrow for UI handling
    if (import.meta.env.DEV) console.error('register error:', err);
    toast.error(err.message || 'Impossible de créer le compte');
  }
};

export const verifyEmailToken = async (token) => {
  try {
    const response = await fetch(`${API_URL}/auth/verify-email?token=${token}`, {
      method: 'GET',
      credentials: 'include',
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || "Erreur de vérification d'email");
    }
  } catch (err) {
    console.error('verify email error:', err);
    throw err;
  }
};

export const requestPasswordReset = async (email) => {
  try {
    const response = await fetch(`${API_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Une erreur est survenue');
    }
  } catch (error) {
    if (import.meta.env.DEV) console.error('forgot-password error:', error);
    toast.error(error.message || 'Une erreur est survenue');
    throw error;
  }
};

export const resetPassword = async (token, newPassword) => {
  try {
    const response = await fetch(`${API_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ token, newPassword }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Une erreur est survenue');
    }

    toast.success('Mot de passe réinitialisé ! Vous pouvez vous connecter.');
  } catch (err) {
    if (import.meta.env.DEV) console.error('reset-password error:', err);
    toast.error(err.message || 'Ce lien est invalide ou a expiré.', { autoClose: 8000 });
    throw err;
  }
};
