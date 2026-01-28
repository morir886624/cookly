import styles from './HomePage.module.css';
import { useRecipeStore } from '../../stores/recipeStore';
import { useEffect, useMemo } from 'react';
import RecipeList from '@/components/organisms/recipe-list/RecipeList';
import Filter from '@/components/molecules/filter/Filter';
import filterRecipes from '../../utils/filterRecipes';
import LoadingCard from '@/components/molecules/loading-card/LoadingCard';

const HomePage = () => {
  const recipes = useRecipeStore((state) => state.recipes);
  const tags = useRecipeStore((state) => state.tags);
  const selectedFilters = useRecipeStore((state) => state.selectedFilters);
  const loading = useRecipeStore((state) => state.loading);
  const error = useRecipeStore((state) => state.error);
  const fetchPublishedRecipes = useRecipeStore((state) => state.fetchPublishedRecipes);
  const fetchTags = useRecipeStore((state) => state.fetchTags);
  const setSelectedFilters = useRecipeStore((state) => state.setSelectedFilters);

  useEffect(() => {
    fetchPublishedRecipes();
    fetchTags();
  }, [fetchPublishedRecipes, fetchTags]);

  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleFilterChange = (filters) => {
    setSelectedFilters(filters);
  };

  const filteredRecipes = useMemo(
    () => filterRecipes(recipes, selectedFilters),
    [recipes, selectedFilters]
  );

  if (error) return <p>Erreur : {error}</p>;

  return (
    <>
      <Filter tags={tags} selectedFilters={selectedFilters} onFilterChange={handleFilterChange} />
      <div className={styles.heading}>
        <h1>Découvrez nos recettes</h1>
        <p>Batch cooking simplifié : recettes + liste de courses automatique</p>
      </div>
      {loading ? (
        <LoadingCard height={180} count={3} />
      ) : (
        <div className={styles.homepage}>
          <RecipeList recipes={filteredRecipes} />
        </div>
      )}
    </>
  );
};

export default HomePage;
