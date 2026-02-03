// src/services/auth.js
import { API_URL } from './config';

export const loginUser = async ({ email, password }) => {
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

export const getMe = async (token) => {
  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(data.error?.message || 'Erreur lors de la récupération des données');
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('getMe error', error);
    throw error;
  }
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

    return {
      userId: user.userId,
      email: user.email,
      pseudonyme: user.pseudonyme,
      message: user.message,
    };
  } catch (err) {
    // Log for debugging and rethrow for UI handling
    console.error('register error:', err);
    throw err;
  }
};

/**
 * Vérifier l'email - appel backend simple pour afficher le résultat
 * Le backend gère TOUTE la logique de vérification
 */
export const verifyEmailToken = async (token) => {
  try {
    const response = await fetch(`${API_URL}/auth/verify-email?token=${token}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(data.error?.message || "Erreur de vérification d'email");
    }

    const data = await response.json();

    return data;
  } catch (err) {
    console.error('verify email error:', err);
    throw err;
  }
};
