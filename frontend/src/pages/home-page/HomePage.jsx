import styles from './HomePage.module.css';
import { useRecipeStore } from '../../stores/recipeStore';
import { useFavoriteStore } from '../../stores/favoriteStore';
import useLoginStore from '../../stores/loginStore';
import { useEffect, useMemo, useRef, useState } from 'react';
import RecipeList from '@/components/organisms/recipe-list/RecipeList';
import Filter from '@/components/molecules/filter/Filter';
import filterRecipes from '../../utils/filterRecipes';
import LoadingCard from '@/components/molecules/loading-card/LoadingCard';
import useRecipeActions from '@/hooks/useRecipeActions';
import { updateRecipdeBadge } from '@/services/api';
import { Cpu } from 'lucide-react';
import ConfirmModal from '@/components/molecules/confirm-modal/ConfirmModal';

const HomePage = () => {
  const recipes = useRecipeStore((state) => state.recipes);
  const tags = useRecipeStore((state) => state.tags);
  const selectedFilters = useRecipeStore((state) => state.selectedFilters);
  const loading = useRecipeStore((state) => state.loading);
  const error = useRecipeStore((state) => state.error);
  const fetchPublishedRecipes = useRecipeStore((state) => state.fetchPublishedRecipes);
  const fetchTags = useRecipeStore((state) => state.fetchTags);
  const setSelectedFilters = useRecipeStore((state) => state.setSelectedFilters);
  const toggleRecipeBadge = useRecipeStore((state) => state.toggleRecipeBadge);

  const { user } = useLoginStore();
  const userId = user?.userId;
  const isAdmin = user?.role === 'admin';
  const fetchFavorites = useFavoriteStore((state) => state.fetchFavorites);

  // Badge modal state
  const [badgeTarget, setBadgeTarget] = useState(null);
  const badgeModalRef = useRef(null);

  // Actions routing, admin context
  const { handleRecipeAction } = useRecipeActions('adminHome', {
    onBadgeAction: (recipeId) => {
      const recipe = recipes.find((r) => r.id === recipeId);
      if (!recipe) return;
      setBadgeTarget(recipe);
    },
  });

  useEffect(() => {
    if (badgeTarget && badgeModalRef.current && !badgeModalRef.current.open) {
      badgeModalRef.current.showModal();
    }
  }, [badgeTarget]);

  useEffect(() => {
    fetchPublishedRecipes();
    fetchTags();

    if (userId) {
      fetchFavorites(userId);
    }
  }, [fetchPublishedRecipes, fetchTags, fetchFavorites, userId]);

  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleFilterChange = (filters) => {
    setSelectedFilters(filters);
  };

  const filteredRecipes = useMemo(
    () => filterRecipes(recipes, selectedFilters),
    [recipes, selectedFilters]
  );

  const getAdminActions = (recipe) => {
    if (recipe.isOfficial) return null;

    return [
      'Voir la recette',
      recipe.isSponsored ? 'Retirer "Approuvée"' : 'Attribuer "Approuvée"',
    ];
  };

  const handleBadgeConfirm = async () => {
    if (!badgeTarget) return;
    try {
      await updateRecipdeBadge(badgeTarget.id, 'sponsored');
      toggleRecipeBadge(badgeTarget.id, 'isSponsored');
    } catch (err) {
      if (import.meta.env.DEV) console.error('Erreur badge : ', err);
    }
  };

  const handleBadgeCancel = () => {
    setBadgeTarget(null);
  };

  if (error) return <p>Erreur : {error}</p>;

  return (
    <>
      <Filter tags={tags} selectedFilters={selectedFilters} onFilterChange={handleFilterChange} />
      <div className={styles.heading}>
        <title>Recettes | Cookly</title>
        <h1>Découvrez nos recettes</h1>
        <p>Batch cooking simplifié : recettes + liste de courses automatique</p>
      </div>
      {loading ? (
        <LoadingCard count={8} />
      ) : (
        <div className={styles.homepage}>
          <RecipeList
            recipes={filteredRecipes}
            getActions={isAdmin ? getAdminActions : undefined}
            onAction={isAdmin ? handleRecipeAction : undefined}
          />
        </div>
      )}

      {badgeTarget && (
        <ConfirmModal
          ref={badgeModalRef}
          title={
            badgeTarget.isSponsored
              ? 'Retirer le badge Approuvée ?'
              : 'Attribuer le badge Approuvé ?'
          }
          message={
            badgeTarget.isSponsored
              ? 'Cette recette ne sera plus mise en avant.'
              : 'Cette recette sera mise en avant.'
          }
          onConfirm={handleBadgeConfirm}
          onCancel={handleBadgeCancel}
          confirmText={badgeTarget.isSponsored ? 'Retirer' : 'Attribuer'}
          variant={badgeTarget.isSponsored ? 'danger' : 'primary'}
        />
      )}
    </>
  );
};

export default HomePage;
