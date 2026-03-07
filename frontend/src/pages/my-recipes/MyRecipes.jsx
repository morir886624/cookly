import PageHeader from '@/components/molecules/page-header/PageHeader';
import styles from './MyRecipes.module.css';
import Filter from '@/components/molecules/filter/Filter';
import { useRecipeStore, useMyRecipesStore } from '@/stores/recipeStore';
import useLoginStore from '@/stores/loginStore';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { RECIPE_ACTIONS } from '../../utils/actionsConfig';
import useRecipeActions from '@/hooks/useRecipeActions';
import { getStatusString } from '@/utils/statusMapping';
import RecipeSection from '@/components/organisms/recipe-section/RecipeSection';
import filterRecipes from '@/utils/filterRecipes';

const MyRecipes = () => {
  const tags = useRecipeStore((state) => state.tags);
  const fetchTags = useRecipeStore((state) => state.fetchTags);
  const selectedFilters = useRecipeStore((state) => state.selectedFilters);
  const setSelectedFilters = useRecipeStore((state) => state.setSelectedFilters);

  // Store pour mes recettes
  const myRecipes = useMyRecipesStore((state) => state.myRecipes);
  const loading = useMyRecipesStore((state) => state.loading);
  const fetchMyRecipes = useMyRecipesStore((state) => state.fetchMyRecipes);
  const clearMyRecipes = useMyRecipesStore((state) => state.clearMyRecipes);

  //   useLoginStore
  const user = useLoginStore((state) => state.user);

  const navigate = useNavigate();
  console.log(myRecipes.length);
  useEffect(() => {
    fetchTags();
    if (!user?.userId) return;
    fetchMyRecipes(user.userId);
    return () => clearMyRecipes();
  }, [user?.userId, fetchMyRecipes, fetchTags, clearMyRecipes]);

  const recipesNumber = myRecipes.length;
  const publishedRecipes = myRecipes.filter((r) => r.statusId === 3);
  const pendingRecipes = myRecipes.filter((r) => r.statusId === 2);
  const hiddenRecipes = myRecipes.filter((r) => r.statusId === 4);
  const draftRecipes = myRecipes.filter((r) => r.statusId === 1);
  const summaryText = `${recipesNumber} recettes crées`;
  const handleFilterChange = (filters) => {
    setSelectedFilters(filters);
  };

  // TODO: Allow filtering the futur
  // eslint-disable-next-line no-unused-vars
  const filteredRecipes = useMemo(() => {
    if (!myRecipes || myRecipes.length === 0) {
      return [];
    }
    return filterRecipes(myRecipes, selectedFilters);
  }, [myRecipes, selectedFilters]);

  const { handleRecipeAction } = useRecipeActions('myRecipes');
  const getRecipeActions = (recipe) => RECIPE_ACTIONS[getStatusString(recipe.statusId)];
  const [closeSignal, setCloseSignal] = useState(0);
  const handleDetailsClose = () => {
    setCloseSignal((prev) => prev + 1);
  };

  // Scroll down to "Masquée section when coming from profile)"
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const el = document.querySelector(location.hash);

      if (el) {
        const offset = 200;
        const top = el.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    }
  }, [location.hash, loading]);

  if (loading) {
    return <div className={styles.loading}>Chargement de vos recettes...</div>;
  }

  return (
    <>
      <title>Mes recettes | Cookly</title>
      <Filter tags={tags} selectedFilters={selectedFilters} onFilterChange={handleFilterChange} />
      <div className={styles.myRecipes}>
        <PageHeader
          title="Mes recettes"
          subtitle={summaryText}
          actionButton={{
            text: 'Créer une recette',
            onClick: () => navigate('/recipes-creation'),
            variant: 'primary',
          }}
        />

        <RecipeSection
          title="Publiées"
          recipes={publishedRecipes}
          handleRecipeAction={handleRecipeAction}
          closeSignal={closeSignal}
          handleDetailsClose={handleDetailsClose}
          getRecipeActions={getRecipeActions}
        />

        <RecipeSection
          title="En attente"
          recipes={pendingRecipes}
          handleRecipeAction={handleRecipeAction}
          closeSignal={closeSignal}
          handleDetailsClose={handleDetailsClose}
          getRecipeActions={getRecipeActions}
        />
        <div id="hidden">
          <RecipeSection
            title="Masquées"
            recipes={hiddenRecipes}
            handleRecipeAction={handleRecipeAction}
            closeSignal={closeSignal}
            handleDetailsClose={handleDetailsClose}
            getRecipeActions={getRecipeActions}
          />
        </div>

        <RecipeSection
          title="Brouillons"
          recipes={draftRecipes}
          handleRecipeAction={handleRecipeAction}
          closeSignal={closeSignal}
          handleDetailsClose={handleDetailsClose}
          getRecipeActions={getRecipeActions}
        />
      </div>
    </>
  );
};

export default MyRecipes;
