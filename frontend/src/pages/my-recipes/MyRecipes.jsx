import PageHeader from '@/components/molecules/page-header/PageHeader';
import styles from './MyRecipes.module.css';
import Filter from '@/components/molecules/filter/Filter';
import { useRecipeStore } from '@/stores/recipeStore';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RECIPE_ACTIONS } from '../../utils/actionsConfig';
import useRecipeActions from '@/hooks/useRecipeActions';
import { getStatusString } from '@/utils/statusMapping';
import RecipeSection from '@/components/organisms/recipe-section/RecipeSection';
import filterRecipes from '@/utils/filterRecipes';
const MyRecipes = () => {
  const tags = useRecipeStore((state) => state.tags);
  const fetchPublishedRecipes = useRecipeStore((state) => state.fetchPublishedRecipes);
  const fetchTags = useRecipeStore((state) => state.fetchTags);
  const selectedFilters = useRecipeStore((state) => state.selectedFilters);
  const setSelectedFilters = useRecipeStore((state) => state.setSelectedFilters);

  // TODO: Move to store.fetchPublishedRecipesByStatus(status) for lazy loading + caching
  const recipes = useRecipeStore((state) => state.recipes);
  const recipesNumber = Object.keys(recipes).length;
  // Currently filters all recipes client-side
  const publishedRecipes = recipes.filter((r) => r.statusId === 3);
  const pendingRecipes = recipes.filter((r) => r.statusId === 2);
  const hiddenRecipes = recipes.filter((r) => r.statusId === 4);
  const draftRecipes = recipes.filter((r) => r.statusId === 1);

  const navigate = useNavigate();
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

  // Actions set-up (3 dots popover menu)
  const { handleRecipeAction } = useRecipeActions('myRecipes');
  // eslint-disable-next-line jsdoc/require-jsdoc
  const getRecipeActions = (recipe) => RECIPE_ACTIONS[getStatusString(recipe.statusId)];
  const [closeSignal, setCloseSignal] = useState(0);
  const handleDetailsClose = () => {
    setCloseSignal((prev) => prev + 1);
  };

  return (
    <>
      <Filter tags={tags} selectedFilters={selectedFilters} onFilterChange={handleFilterChange} />
      <div className={styles.myRecipes}>
        <PageHeader
          title="Mes recettes"
          subtitle="recettes créées"
          // TODO: rendre dynamique
          count={recipesNumber}
          actionButton={{
            text: 'Crééer un recette',
            // eslint-disable-next-line jsdoc/require-jsdoc
            onClick: () => navigate('/recipes-creation'),
            variant: 'primary',
          }}
        />

        {/* TODO: Sort sections conditionnal rendering */}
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

        <RecipeSection
          title="Masquées"
          recipes={hiddenRecipes}
          handleRecipeAction={handleRecipeAction}
          closeSignal={closeSignal}
          handleDetailsClose={handleDetailsClose}
          getRecipeActions={getRecipeActions}
        />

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
