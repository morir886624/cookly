import PageHeader from '@/components/molecules/page-header/PageHeader';
import styles from './MyFavorites.module.css';
import { useNavigate } from 'react-router-dom';
import { useEffect, useMemo } from 'react';
import filterRecipes from '@/utils/filterRecipes';
import { useRecipeStore } from '@/stores/recipeStore';
import Filter from '@/components/molecules/filter/Filter';

const MyFavorites = () => {
  const navigate = useNavigate();
  const recipes = useRecipeStore((state) => state.recipes);
  const tags = useRecipeStore((state) => state.tags);
  const selectedFilters = useRecipeStore((state) => state.selectedFilters);
  const fetchPublishedRecipes = useRecipeStore((state) => state.fetchPublishedRecipes);
  const fetchTags = useRecipeStore((state) => state.fetchTags);
  const setSelectedFilters = useRecipeStore((state) => state.setSelectedFilters);
  const loading = useRecipeStore((state) => state.loading);
  const error = useRecipeStore((state) => state.error);

  useEffect(() => {
    fetchPublishedRecipes();
    fetchTags();
  }, [fetchPublishedRecipes, fetchTags]);

  const handleFilterChange = (filters) => {
    setSelectedFilters(filters);
  };

  // TODO: à coder en vrai
  const summary = '3 recettes en favoris';

  const filteredRecipes = useMemo(
    () => filterRecipes(recipes, selectedFilters),
    [recipes, selectedFilters]
  );

  if (loading) return <p>Chargement…</p>;
  if (error) return <p>Erreur : {error}</p>;

  return (
    <>
      <Filter tags={tags} selectedFilters={selectedFilters} onFilterChange={handleFilterChange} />

      <div className={styles.myFavorites}>
        <PageHeader
          title="Mes favoris"
          subtitle={summary}
          actionButton={{
            text: "Découvrir d'autres recettes",
            // eslint-disable-next-line jsdoc/require-jsdoc
            onClick: () => navigate('/'),
            variant: 'primary',
          }}
        />
      </div>
    </>
  );
};

export default MyFavorites;
