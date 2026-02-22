import { toast } from 'react-toastify';
import fetchWithAuth from './apiClient';
import { API_URL } from './config';
const url = `${API_URL}/ingredients`;

export const fetchIngredients = async () => {
  try {
    const data = await fetchWithAuth(url, {
      method: 'GET',
    });
    return data.ingredients;
  } catch (err) {
    if (import.meta.env.DEV) console.error('fetchingredients error: ', err);
    throw err;
  }
};

export const fetchCategories = async () => {
  try {
    const response = await fetch(`${url}/categories`, {
      method: 'GET',
    });
    if (!response.ok) {
      throw new Error('Erreur lors de la récupération des catégories');
    }
    const data = await response.json();
    return data.categories;
  } catch (err) {
    if (import.meta.env.DEV) console.error('fecthCategories error : ', err);
    throw err;
  }
};

export const fetchUnits = async () => {
  try {
    const data = await fetchWithAuth(`${url}/units`, {
      method: 'GET',
    });
    return data.units;
  } catch (err) {
    if (import.meta.env.DEV) console.error('fecthUnits error : ', err);
    throw err;
  }
};

export const createIngredient = async (name, categoryId, unitIds) => {
  try {
    await fetchWithAuth(url, {
      method: 'POST',
      body: JSON.stringify({
        name,
        categoryId,
        unitIds,
      }),
    });
    toast.success('Ingrédient crée');
    console.log(name, categoryId, unitIds);
  } catch (err) {
    toast.error(err.message || "Erreur lors de la création de l'ingrédient");
  }
};

export const updateIngredient = async (id, name, categoryId, unitIds) => {
  try {
    await fetchWithAuth(`${url}/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        name,
        categoryId,
        unitIds,
      }),
    });
    toast.success('Ingrédient modifié');
    console.log(name, categoryId, unitIds);
  } catch (err) {
    toast.error(err.message || "Erreur lors de la modification de l'ingrédient");
  }
};

export const deleteIngredient = async (id) => {
  try {
    await fetchWithAuth(`${url}/${id}`, {
      method: 'DELETE',
    });
    toast.success('Ingrédient supprimé');
  } catch (err) {
    toast.error(err.message || "Erreur lors de la suppression de l'ingrédient");
  }
};
