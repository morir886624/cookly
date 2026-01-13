import styles from './HomePage.module.css';
import { useRecipeStore } from '../../stores/recipeStore';
import { useEffect } from 'react';

const HomePage = () => {
  const recipes = useRecipeStore((state) => state.recipes);
  const loading = useRecipeStore((state) => state.loading);
  const error = useRecipeStore((state) => state.error);
  const fetchRecipes = useRecipeStore((state) => state.fetchRecipes);

  useEffect(() => {
    fetchRecipes();
  }, [fetchRecipes]);

  if (loading) return <p>Chargement…</p>;
  if (error) return <p>Erreur : {error}</p>;

  return (
    <div className={styles.homepage}>
      <h1>Liste des recettes</h1>

      {recipes.length === 0 && <p>Aucune recette trouvée.</p>}

      <ul>
        {recipes.map((recipe) => (
          <li key={recipe.id}>{recipe.title}</li>
        ))}
      </ul>
    </div>
  );
};

export default HomePage;
