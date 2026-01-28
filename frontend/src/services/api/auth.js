// src/services/auth.js
import { API_URL } from './config';

/**
 * Connexion FAKE via json-server
 */
export const login = async ({ email, password }) => {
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
      user: {
        id: data.userId,
        email: data.email,
        pseudonyme: data.pseudonyme,
        role: data.role,
      },
      token: data.token,
      refreshToken: data.refreshToken,
    };
  } catch (err) {
    // Log for debugging and rethrow for UI handling
    console.error('login error:', err);
    throw err;
  }
};

/**
 * Création de compte - Envoie un email de vérification
 */
export const register = async ({ email, password }) => {
  try {
    const normalizedEmail = email.trim().toLowerCase();

    // Create user and send verification email
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email,
        password: password
      }),
    });
    console.log(response);
    
    if (!response.ok) {
      const text = await response.text();
      //console.error('json-server error:', response.status, text);
      throw new Error('Impossible de créer le compte !');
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

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Erreur de vérification d\'email');
    }

    return data;
  } catch (err) {
    console.error('verify email error:', err);
    throw err;
  }
};
