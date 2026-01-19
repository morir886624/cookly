import styles from './HomePage.module.css';
import { useRecipeStore } from '../../stores/recipeStore';
import { useEffect, useMemo } from 'react';
import RecipeList from '@/components/organisms/recipe-list/RecipeList';
import Filter from '@/components/molecules/filter/Filter';

const HomePage = () => {
  const recipes = useRecipeStore((state) => state.recipes);
  const tags = useRecipeStore((state) => state.tags);
  const selectedFilters = useRecipeStore((state) => state.selectedFilters);
  const loading = useRecipeStore((state) => state.loading);
  const error = useRecipeStore((state) => state.error);
  const fetchRecipes = useRecipeStore((state) => state.fetchRecipes);
  const fetchTags = useRecipeStore((state) => state.fetchTags);
  const setSelectedFilters = useRecipeStore((state) => state.setSelectedFilters);

  useEffect(() => {
    fetchRecipes();
    fetchTags();
  }, [fetchRecipes, fetchTags]);

  const handleFilterChange = (filters) => {
    setSelectedFilters(filters);
  };

  const filteredRecipes = useMemo(() => {
    return recipes.filter((recipe) => {
      const matchesTags =
        selectedFilters.tagIds.length === 0
          ? true
          : selectedFilters.tagIds.every((tagId) => recipe.tagIds.includes(tagId));
      const matchesSearch =
        selectedFilters.searchText === ''
          ? true
          : recipe.title.toLowerCase().includes(selectedFilters.searchText.toLowerCase()) ||
            recipe.description.toLowerCase().includes(selectedFilters.searchText.toLowerCase());

      return matchesTags && matchesSearch;
    });
  }, [recipes, selectedFilters]);

  if (loading) return <p>Chargement…</p>;

  if (error) return <p>Erreur : {error}</p>;

  return (
    <>
      <Filter tags={tags} selectedFilters={selectedFilters} onFilterChange={handleFilterChange} />
      <div className={styles.heading}>
        <h1>Découvrez nos recettes</h1>
        <p>Batch cooking simplifié : recettes + liste de courses automatique</p>
      </div>
      <div className={styles.homepage}>
        <RecipeList recipes={filteredRecipes} />
      </div>
    </>
  );
};

export default HomePage;
