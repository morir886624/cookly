import { API_URL } from '../api/config.js';
// -------------------- REVIEWS --------------------

export const fetchReviewsByRecipe = async (recipeId) => {
    try {
        const response = await fetch(
            `${API_URL}/reviews?recipeId=${recipeId}`,
            {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                },
            }
        );

        if (!response.ok) {
            const text = await response.text();
            throw new Error(
                `HTTP ${response.status}: ${text || 'Failed to load reviews'}`
            );
        }

        const data = await response.json();
        return data; // [{ id, recipeId, rating, difficulty, comment, author, createdAt }]
    } catch (err) {
        console.error('fetchReviewsByRecipe error:', err);
        throw err;
    }
};

export const createReview = async (recipeId, review) => {
    try {
        const response = await fetch(`${API_URL}/reviews`, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                ...review,
                recipeId,
                createdAt: new Date().toISOString(),
            }),
        });

        if (!response.ok) {
            const text = await response.text();
            throw new Error(
                `HTTP ${response.status}: ${text || 'Failed to create review'}`
            );
        }

        const data = await response.json();
        return data;
    } catch (err) {
        console.error('createReview error:', err);
        throw err;
    }
};
// -------------------- END REVIEWS --------------------
