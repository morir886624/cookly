import styles from './HomePage.module.css';
import { useRecipeStore } from '../../stores/recipeStore';
import { useEffect } from 'react';
import RecipeList from '@/components/organisms/recipe-list/RecipeList';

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
    <>
      <div className={styles.heading}>
        <h1>Découvrez nos recettes</h1>
        <p>Batch cooking simplifié : recettes + liste de courses automatique</p>
      </div>
      <div className={styles.homepage}>
        <RecipeList recipes={recipes} />
      </div>
    </>
  );
};

export default HomePage;
