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
 * Création de compte FAKE
 */
export const register = async ({ email, password }) => {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    // Vérifier si l'utilisateur existe déjà
    const check = await fetch(`${API_URL}/users?email=${normalizedEmail}`);
    const existingUsers = await check.json();

    if (existingUsers.length > 0) {
      throw new Error('Email déjà utilisé');
    }

    // create user
    const response = await fetch(`${API_URL}/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: normalizedEmail,
        password: String(password),
        roleId: 1, // default id role : member
        isActive: true,
        createdAt: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error('json-server error:', response.status, text);
      throw new Error('Impossible de créer le compte !');
    }

    const user = await response.json();

    return {
      user,
      token: `fake-token-${user.id}`,
    };
  } catch (err) {
    // Log for debugging and rethrow for UI handling
    console.error('register error:', err);
    throw err;
  }
};
