const API_URL_MOCK = 'http://localhost:3000'; // base URL directe

export const fetchTags = async () => {
  try {
    const response = await fetch(`${API_URL_MOCK}/tags`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = response.json();
      throw new Error(errorData.error?.message || 'Erreur lors du chargement des tags');
    }

    const data = await response.json();
    return data; // Array of tags: [{ id, label }, ...]
  } catch (err) {
    console.error('fetchTags error:', err);
    throw err;
  }
};
