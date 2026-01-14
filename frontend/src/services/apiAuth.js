// src/services/auth.js

const API_URL = 'http://localhost:3000';

/**
 * Connexion FAKE via json-server
 */
export const login = async ({ email, password }) => {
    try {
        const response = await fetch(`${API_URL}/users?email=${email}&password=${password}`);

        if (!response.ok) {
            const text = await response.text();
            throw new Error(`HTTP ${response.status}: ${text || 'Erreur serveur'}`);
        }

        const users = await response.json();

        if (users.length === 0) {
            const text = await response.text();
            throw new Error(`HTTP ${response.status}: ${text || 'Email ou mot de passe incorrect'}`);
        }

        const user = users[0];

        // Fake token
        return {
            user,
            token: `fake-token-${user.id}`,
        };
    } catch (err) {
        // Log for debugging and rethrow for UI handling
        console.error('fetchFoodList error:', err);
        throw err;
    }
};

/**
 * Création de compte FAKE
 */
export const register = async ({ email, password }) => {
    try{
        // Vérifier si l'utilisateur existe déjà
        const check = await fetch(`${API_URL}/users?email=${email}`);
        const existingUsers = await check.json();

        if (existingUsers.length > 0) {
            const text = await response.text();
            throw new Error(`HTTP ${response.status}: ${text || 'Email déjà utilisé'}`);
        }

        // create user
        const response = await fetch(`${API_URL}/users`, {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            },
            body: JSON.stringify({
            email,
            password,
            roleId: 1, // default id role : member
            isActive: true,
            createdAt: new Date().toISOString(),
            }),
        });

        if (!response.ok) {
            const text = await response.text();
            throw new Error(`HTTP ${response.status}: ${text || 'Impossible de créer le compte'}`)
        }

        const user = await response.json();

        return {
            user,
            token: `fake-token-${user.id}`,
        };
    } catch (err) {
        // Log for debugging and rethrow for UI handling
        console.error('fetchFoodList error:', err);
        throw err;
    }
};
