// src/pages/my-favorites/MyFavorites.jsx
import PageHeader from '@/components/molecules/page-header/PageHeader';
import styles from './MyFavorites.module.css';
import { useNavigate } from 'react-router-dom';
import { useEffect, useMemo } from 'react';
import { useRecipeStore } from '@/stores/recipeStore';
import { useFavoriteStore } from '@/stores/favoriteStore';
import useLoginStore from '@/stores/loginStore';
import Filter from '@/components/molecules/filter/Filter';
import RecipeList from '@/components/organisms/recipe-list/RecipeList';
import filterRecipes from '@/utils/filterRecipes';

/**
 * MyFavorites page — displays user's favorited recipes with filtering
 *
 * @returns {JSX.Element}
 */
const MyFavorites = () => {
  const navigate = useNavigate();

  // Recipe store
  const recipes = useRecipeStore((s) => s.recipes);
  const tags = useRecipeStore((s) => s.tags);
  const selectedFilters = useRecipeStore((s) => s.selectedFilters);
  const fetchPublishedRecipes = useRecipeStore((s) => s.fetchPublishedRecipes);
  const fetchTags = useRecipeStore((s) => s.fetchTags);
  const setSelectedFilters = useRecipeStore((s) => s.setSelectedFilters);

  // Favorite store
  const { favorites, fetchFavorites, loadingFavorites } = useFavoriteStore();

  // Auth
  const { user } = useLoginStore();
  const userId = user?.userId;

  // Load data
  useEffect(() => {
    fetchPublishedRecipes();
    fetchTags();

    if (userId) {
      fetchFavorites(userId);
    }
  }, [userId, fetchPublishedRecipes, fetchTags, fetchFavorites]);

  // Keep only favorite recipes (type-safe)
  const favoriteRecipes = useMemo(() => {
    return recipes.filter((recipe) => favorites.includes(Number(recipe.id)));
  }, [recipes, favorites]);

  // Apply filters on favorites
  const filteredFavoriteRecipes = useMemo(() => {
    return filterRecipes(favoriteRecipes, selectedFilters);
  }, [favoriteRecipes, selectedFilters]);

  const summary = `${filteredFavoriteRecipes.length} recette${filteredFavoriteRecipes.length > 1 ? 's' : ''} en favoris`;

  return (
    <>
      <title>Favoris | Cookly</title>
      <meta name="description" content="Retrouvez toutes vos recettes favorites sauvegardées sur Cookly." />
      <div className={styles.myFavorites}>
        <Filter tags={tags} selectedFilters={selectedFilters} onFilterChange={setSelectedFilters} />

        <PageHeader
          title="Mes favoris"
          subtitle={summary}
          actionButton={{
            text: "Découvrir d'autres recettes",
            onClick: () => navigate('/'),
            variant: 'primary',
          }}
        />

        {loadingFavorites || recipes.length === 0 ? (
          <p>Chargement des favoris…</p>
        ) : filteredFavoriteRecipes.length === 0 ? (
          <p>Aucune recette en favoris</p>
        ) : (
          <RecipeList recipes={filteredFavoriteRecipes} />
        )}
      </div>
    </>
  );
};

export default MyFavorites;
