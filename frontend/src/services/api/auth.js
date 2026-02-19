// src/services/auth.js
import { toast } from 'react-toastify';
import fetchWithAuth from './apiClient';
import { API_URL } from './config';

// eslint-disable-next-line jsdoc/require-jsdoc
export const loginUser = async ({ email, password }) => {
  // TODO: add taosts here rather than in LoginPage.jsx
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Erreur de la connexion');
    }

    const data = await response.json();

    return {
      token: data.token,
      refreshToken: data.refreshToken,
    };
  } catch (err) {
    // Log for debugging and rethrow for UI handling
    console.error('login error:', err);
    throw err;
  }
};

// eslint-disable-next-line jsdoc/require-jsdoc
export const getMe = async (token) => {
  const data = await fetchWithAuth(
    `${API_URL}/auth/me`,
    {
      method: 'GET',
    },
    true,
    token
  );
  return data;
};

/**
 * Création de compte - Envoie un email de vérification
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
      //console.error('json-server error:', response.status, text);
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

// eslint-disable-next-line jsdoc/require-jsdoc
export const verifyEmailToken = async (token) => {
  try {
    const response = await fetch(`${API_URL}/auth/verify-email?token=${token}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || "Erreur de vérification d'email");
    }

    const data = await response.json();

    return data;
  } catch (err) {
    console.error('verify email error:', err);
    throw err;
  }
};
