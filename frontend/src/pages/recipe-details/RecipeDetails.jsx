// src/pages/RecipeDetails.jsx
import styles from './RecipeDetails.module.css';
import { useEffect, useState } from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { useRecipeStore } from '@/stores/recipeStore';
import FavoriteHeart from '@/components/atoms/favorite-heart/FavoriteHeart';
import Badge from '@/components/atoms/badge/Badge';
import DifficultyHats from '@/components/atoms/difficulty-hats/DifficultyHats';
import Rating from '@/components/atoms/rating/Rating';
import CookingTime from '@/components/atoms/cooking-time/CookingTime';
import PortionsCounter from '@/components/atoms/portions-counter/PortionsCounter';
import Tag from '@/components/atoms/tag/Tag';
import Button from '@/components/atoms/button/Button';
import DetailsSlider from '@/components/atoms/details-slider/DetailsSlider';
import IngredientListItem from '@/components/atoms/ingredient-list-item/IngredientListItem';
import { useNavigate } from 'react-router-dom';
import { Triangle, Undo2 } from 'lucide-react';
import { useSessionStore } from '@/stores/sessionStore';
import { toast } from 'react-toastify';

/**
 * RecipeDetails Page Component
 *
 * Displays the full details of a recipe, including:
 * - Hero image
 * - Tags, title, author
 * - Metadata (portions, preparation time, difficulty, rating)
 * - A tabbed interface for ingredients, steps, and reviews
 *
 * Core behaviors:
 * - Retrieves recipe ID from URL via `useParams`
 * - Loads recipes from the global store if missing
 * - Manages portion scaling
 * - Manages active tab state (ingredients | steps | reviews)
 *
 * Local State:
 * @state {number} portions - Current number of servings displayed
 * @state {'ingredients'|'etapes'|'avis'} activeTab - Currently selected tab
 *
 * @returns {JSX.Element} The complete recipe details page
 *
 * @example
 * // Route usage:
 * <Route path="/recipe/:id" element={<RecipeDetails />} />
 */
const RecipeDetails = () => {
  const { id } = useParams();
  const numericId = Number(id);

  const navigate = useNavigate();
  const { addRecipeToSession } = useSessionStore();

  const handleClick = () => {
    navigate(`/`);
  };

  // ---------------------- Store slices (hooks must remain unconditional) ----------------------
  const recipes = useRecipeStore((s) => s.recipes);
  const tags = useRecipeStore((s) => s.tags);
  const loading = useRecipeStore((s) => s.loading);
  const error = useRecipeStore((s) => s.error);
  const fetchRecipes = useRecipeStore((s) => s.fetchRecipes);

  // Find the current recipe
  const recipe = recipes.find((r) => Number(r.id) === numericId);

  // ---------------------- Local state ----------------------
  const [portions, setPortions] = useState(() =>
    Number.isFinite(recipe?.defaultServings) ? recipe.defaultServings : 1
  );

  /**
   * Active tab for the details slider.
   * Allowed values: 'ingredients' | 'etapes' | 'avis'
   */
  const [activeTab, setActiveTab] = useState('ingredients');

  /**
   * Sync portions when navigating between recipes.
   */
  useEffect(() => {
    const next = Number.isFinite(recipe?.defaultServings) ? recipe.defaultServings : 1;
    setPortions(next);
  }, [recipe?.defaultServings]);

  /**
   * Fetch recipes if the user lands directly on this page
   * and the store is still empty.
   */
  useEffect(() => {
    if (!recipe && !loading && !error) {
      fetchRecipes();
    }
  }, [recipe, loading, error, fetchRecipes]);

  // ---------------------- Computed values ----------------------
  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleInc = () => setPortions((p) => p + 1);
  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleDec = () => setPortions((p) => (p > 1 ? p - 1 : 1));

  // eslint-disable-next-line jsdoc/require-jsdoc
  const formatMinutes = (m) => `${Number(m ?? 0)} min`;
  const preparationTimeStr = formatMinutes(recipe.preparationTime);

  const recipeTags =
    Array.isArray(recipe.tagIds) && Array.isArray(tags)
      ? tags.filter((t) => recipe.tagIds.includes(t.id))
      : [];

  const totalTime = (recipe.preparationTime ?? 0) + (recipe.cookingTime ?? 0);

  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleTabChange = (tab) => setActiveTab(tab);

  const handleAddRecipetoSession = () => {
    addRecipeToSession(recipe, portions);
    toast.info('Recette ajoutée a la session');
  };

  // ---------------------- Early returns ----------------------
  if (loading) return <p>Chargement</p>;
  if (error) return <p>Erreur: {error}</p>;
  if (!recipe) return <p>Recette non trouvée</p>;

  // ---------------------- Render ----------------------
  return (
    <section>
      {/* Hero image */}
      <div>
        {(recipe.photoUrl || recipe.image) && (
          <img
            src={recipe.photoUrl ?? recipe.image}
            alt={recipe.title}
            className={styles.imageHero}
          />
        )}
      </div>

      {/* Header section */}
      <section className={styles.sectionHero}>
        <div className={styles.icons}>
          <button onClick={handleClick} aria-label="Close recipe" className={styles.buttonClose}>
            <Undo2 />
          </button>
          <Badge isOfficial={recipe.isOfficial} isApproved={recipe.isApproved} />
          <span className={styles.favorite}>
            <FavoriteHeart />
          </span>
        </div>

        <div className={styles.heroRecette}>
          {/* Tags */}
          <div className={styles.tags}>
            {recipeTags.map((t) => (
              <Tag key={t.id} label={t.label} isActive={false} onClick={() => {}} />
            ))}
          </div>

          {/* Title */}
          <div className={styles.titles}>
            <h1>{recipe.title}</h1>
            <p>Par {recipe.author?.pseudonyme}</p>
          </div>

          {/* Metadata row */}
          <div className={styles.diffRating}>
            <PortionsCounter portions={portions} onIncrement={handleInc} onDecrement={handleDec} />

            <CookingTime cookingTime={preparationTimeStr} />

            <DifficultyHats
              difficulty={recipe.declaredDifficulty}
              className={styles.difficultyWrapper}
            />

            <Rating
              rating={recipe.averageQuality}
              totalReviews={recipe.reviewCount}
              className={styles.ratingWrapper}
            />
          </div>
        </div>

        <div className={styles.tags}>
          <Button onClick={handleAddRecipetoSession}>Ajouter à la session</Button>
        </div>

        {/* Details slider */}
        <section className={styles.detailsSlider}>
          <div className={styles.detailsSliderElements}>
            <DetailsSlider activeTab={activeTab} onTabChange={handleTabChange} />

            {/* Ingredients */}
            {activeTab === 'ingredients' && Array.isArray(recipe.ingredients) && (
              <section>
                <ul className={styles.ingredients}>
                  {recipe.ingredients.map((ing, idx) => (
                    <IngredientListItem
                      key={`${ing.name}-${idx}`}
                      name={ing.name}
                      quantity={ing.quantity}
                      unit={ing.unit}
                    />
                  ))}
                </ul>
              </section>
            )}

            {/* Steps */}
            {activeTab === 'etapes' && Array.isArray(recipe.steps) && (
              <section>
                <ol className={styles.steps}>
                  {recipe.steps
                    .slice()
                    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                    .map((step, idx) => (
                      <li key={step.order ?? idx}>{step.description}</li>
                    ))}
                </ol>
              </section>
            )}
            {/* TODO: Replace this placeholder with real review rendering
              once recipe.reviews is available from the API */}
            {activeTab === 'avis' && (
              <section>
                <p>Aucun avis pour le moment.</p>
              </section>
            )}
          </div>
          {/* TODO: Replace this NavLink with the real report page
              once the /signaler/:id route is fully implemented */}
          <div className={styles.signaler}>
            <Triangle className={styles.triangle} />
            <NavLink to={`/signaler/${recipe.id}`}>Signaler cette recette</NavLink>
          </div>
        </section>
      </section>
    </section>
  );
};

export default RecipeDetails;
