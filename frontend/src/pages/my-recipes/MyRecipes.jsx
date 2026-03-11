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
  useEffect(() => {
    fetchTags();
    if (!user?.userId) return;
    fetchMyRecipes(user.userId);
    return () => clearMyRecipes();
  }, [user?.userId, fetchMyRecipes, fetchTags, clearMyRecipes]);

  const filteredRecipes = useMemo(() => {
    if (!myRecipes || myRecipes.length === 0) return [];
    return filterRecipes(myRecipes, selectedFilters);
  }, [myRecipes, selectedFilters]);
  const recipesNumber = filterRecipes.length;
  const publishedRecipes = filteredRecipes.filter((r) => r.statusId === 3);
  const pendingRecipes = filteredRecipes.filter((r) => r.statusId === 2);
  const hiddenRecipes = filteredRecipes.filter((r) => r.statusId === 4);
  const draftRecipes = filteredRecipes.filter((r) => r.statusId === 1);
  const summaryText = `${recipesNumber} recettes créées`;
  const handleFilterChange = (filters) => {
    setSelectedFilters(filters);
  };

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
      <meta name="description" content="Gérez vos recettes publiées et brouillons sur Cookly." />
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
