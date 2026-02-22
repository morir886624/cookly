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
 * SessionRecipeCard — UI Molecule for managing recipes inside
 * a shopping/planning session.
 *
 * Displays the recipe thumbnail, title, portion counter, and a remove button.
 * Supports a slide‑left animation when the recipe is removed.
 *
 * All business logic (removal, undo via toast, updating portions) is
 * delegated to the parent component through callbacks.
 *
 * @component
 *
 * @param {object} props - Component properties
 *
 * @param {object} props.recipe - Recipe data
 * @param {number|string} props.recipe.id - Unique recipe identifier
 * @param {string} props.recipe.title - Recipe title
 * @param {string} [props.recipe.photoUrl] - Optional URL to the recipe image
 * @param {number} props.recipe.defaultServings - Default number of servings
 *
 * @param {number} props.portions - Current portions used in the session
 *
 * @param {Function} props.onPortionChange
 * Callback triggered when the user increases or decreases the portions.
 * Receives `newPortions: number` as its only argument.
 *
 * @param {Function} props.onRemove
 * Callback fired when the user clicks the remove button.
 * The parent component is responsible for removing the recipe
 * and handling undo/toasts.
 *
 * @returns {JSX.Element} A fully interactive recipe card for session usage
 *
 * @example
 * <SessionRecipeCard
 *   recipe={recipe}
 *   portions={8}
 *   onPortionChange={(p) => updateSessionRecipePortions(recipe.id, p)}
 *   onRemove={() => handleRemoveRecipe(recipe.id)}
 * />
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
    <div className={styles.myFavorites}>
      <title>Favoris | Cookly</title>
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
  );
};

export default MyFavorites;
