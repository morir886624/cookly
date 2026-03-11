// src/pages/RecipeDetails.jsx
import styles from './RecipeDetails.module.css';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useRecipeStore } from '@/stores/recipeStore';
import { useReviewStore } from '@/stores/reviewStore';
import { useFavoriteStore } from '@/stores/favoriteStore';
import useLoginStore from '@/stores/loginStore';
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
import ReviewCard from '@/components/molecules/review-card/ReviewCard';
import { fetchRecipeById } from '@/services/api';
import FormSignaler from '@/components/molecules/form-signaler/FormSignaler';
import FormReview from '@/components/molecules/form-review/FormReview';
import { ADMINISTRATION_ACTIONS } from '@/utils/actionsConfig';
import { getRecipePlaceholder } from '@/utils/recipePlaceholders';
import { cloudinarySrcset, cloudinaryUrl } from '@/utils/cloudinaryUrl';
import RecipeBanner from '@/components/atoms/recipe-banner/RecipeBanner';

/**
 * RecipeDetails Page Component
 *
 * Displays comprehensive details about a single recipe including:
 * - Recipe photo, title, author, and metadata (difficulty, rating, cooking time)
 * - Interactive portions counter
 * - Tabbed interface for ingredients, cooking steps, and user reviews
 * - Favorite toggle functionality
 * - Add to shopping session capability
 * - User review submission form
 * - Recipe reporting/signaling feature
 *
 * The component handles:
 * - Loading recipe data from API
 * - Syncing user favorites from the database
 * - Managing portions for ingredient calculations
 * - Tab navigation between different recipe sections
 * - Conditional rendering based on authentication status
 *
 * @component
 * @returns {JSX.Element} Recipe details page with interactive features
 *
 * @example
 * // Accessed via route /recipes/:id
 * <Route path="/recipes/:id" element={<RecipeDetails />} />
 */
const RecipeDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const numericId = Number(id);

  // ---------------------- Recipe Store ----------------------
  const tags = useRecipeStore((s) => s.tags);
  // Added by thomas 10/02 for potions management
  const setRecipePortions = useRecipeStore((s) => s.setRecipePortions);
  const getRecipePortions = useRecipeStore((s) => s.getRecipePortions);

  // ---------------------- Auth Store ----------------------
  const user = useLoginStore((s) => s.user);
  const userId = user?.userId;

  // ---------------------- Favorite Store ----------------------
  const fetchFavorites = useFavoriteStore((state) => state.fetchFavorites);

  // ---------------------- Review Store ----------------------
  const reviewsByRecipe = useReviewStore((s) => s.reviewsByRecipe);
  const reviewsLoading = useReviewStore((s) => s.loading);
  const reviewsError = useReviewStore((s) => s.error);
  const fetchReviews = useReviewStore((s) => s.fetchReviews);
  const clearError = useReviewStore((s) => s.clearError);

  // ---------------------- Session Store ----------------------
  // Modified by thomas 10/02 for potions management
  const { addRecipeToSession, sessionRecipes } = useSessionStore();

  // ---------------------- FormSignaler states ----------------------
  const recipeSignalerRef = useRef(null);
  const reviewFormRef = useRef(null);

  // ---------------------- Form review state ----------------------
  const reviews = reviewsByRecipe[numericId] || [];

  // ---------------------- Recipe State ----------------------
  const [recipe, setRecipe] = useState([]);
  const [recipeTags, setRecipeTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ---------------------- Recipe Loading ----------------------
  useEffect(() => {
    /**
     * Load recipe details from API and filter relevant tags
     * Sets recipe data and handles loading/error states
     * Also loads user favorites if authenticated
     */
    const loadRecipe = async () => {
      try {
        const recipe = await fetchRecipeById(numericId);
        const recipeTags =
          Array.isArray(recipe.tagIds) && Array.isArray(tags)
            ? tags.filter((t) => recipe.tagIds.includes(t.id))
            : [];
        setRecipe(recipe);

        setRecipeTags(recipeTags);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    loadRecipe();

    // Load user favorites from database if authenticated
    if (userId) {
      fetchFavorites(userId);
    }
  }, [numericId, tags, userId, fetchFavorites]);

  // ---------------------- Local portions state ----------------------
  const [portions, setPortions] = useState(4);
  // ---------------------- Tabs management ----------------------
  const [activeTab, setActiveTab] = useState('ingredients');

  // ---------------------- Reviews loading ----------------------
  /**
   * Fetch reviews when user switches to the 'avis' tab
   * Prevents unnecessary API calls when on other tabs
   */
  useEffect(() => {
    if (activeTab === 'avis' && numericId) {
      fetchReviews(numericId);
    }
  }, [activeTab, numericId, fetchReviews]);

  // ---------------------- Global portions management ----------------------
  /**
   * Synchronize portions counter when navigating between different recipes
   * Resets to recipe's default servings on recipe change
   */
  useEffect(() => {
    if (recipe?.defaultServings) {
      setPortions(getRecipePortions(numericId, recipe, user?.defaultServings));
    }
  }, [recipe?.defaultServings, numericId, recipe, getRecipePortions, user?.defaultServings]);

  const handleGoback = () => navigate(-1);

  const handleInc = () =>
    setPortions((p) => {
      const next = p + 1;
      setRecipePortions(numericId, next);
      return next;
    });

  const handleDec = () =>
    setPortions((p) => {
      const next = p > 1 ? p - 1 : 1;
      setRecipePortions(numericId, next);
      return next;
    });

  const formatMinutes = (m) => `${Number(m ?? 0)} min`;

  const preparationTimeStr = formatMinutes(recipe.preparationTime);

  const handleTabChange = (tab) => setActiveTab(tab);

  // Added by thomas 10/02
  const portionRatio = portions / recipe.defaultServings;
  const scaledIngredients = recipe.ingredients?.map((i) => ({
    ...i,
    quantity: Math.round(i.quantity * portionRatio * 100) / 100,
  }));

  /**
   * Add recipe to shopping session with current portions
   */
  const handleAddRecipetoSession = () => {
    const exists = sessionRecipes.find((i) => i.recipeId === recipe.id);
    if (exists) {
      toast.info(
        'Vous avez déjà ajouté cette recette. Vous pouvez modifier les quantitées depuis la page Session',
        { autoClose: 5000 }
      );
    } else {
      addRecipeToSession(recipe, portions);
      toast.info('Recette ajoutée a la session');
    }
  };

  /**
   * Open the signal/report recipe modal dialog
   */
  const openSignalDialog = () => {
    if (recipeSignalerRef.current) {
      recipeSignalerRef.current.showModal();
    }
  };

  // ---------------------- Early returns ----------------------
  if (loading) return <p>Chargement</p>;
  if (error) return <p>Erreur: {error}</p>;
  if (!recipe) return <p>Recette non trouvée</p>;

  const getReviewActions = () => ADMINISTRATION_ACTIONS.review;

  const photoSrc = recipe.photoUrl || getRecipePlaceholder(recipe.tagIds || []);
  const isPublished = recipe.status === 'published';
  // ---------------------- Render ----------------------
  return (
    <div className={styles.recipeDetails}>
      <title>Détails de recette | Cookly</title>
      <meta
        name="description"
        content={`Recette "${recipe.title}" — ingrédients, étapes de préparation et avis de la communauté Cookly.`}
      />
      <RecipeBanner
        status={recipe.status}
        reasons={recipe.moderationReasons}
        userRole={user?.role}
      />
      {/* Hero image */}
      <div className={styles.imageHero}>
        <img
          src={cloudinaryUrl(photoSrc, { width: 680 })}
          srcSet={cloudinarySrcset(photoSrc, [400, 680, 1360])}
          sizes="(min-width: 768px) 680px, 100vw"
          alt={recipe.title}
        />
      </div>

      {/* Header section */}
      <section className={styles.sectionHero}>
        <div className={styles.icons}>
          <button onClick={handleGoback} aria-label="Close recipe" className={styles.buttonClose}>
            <Undo2 />
          </button>
          <Badge isOfficial={recipe.isOfficial} size="medium" isApproved={recipe.isApproved} />
          {isPublished && (
            <span className={styles.favorite}>
              <FavoriteHeart recipeId={numericId} />
            </span>
          )}
        </div>

        <div className={styles.heroRecette}>
          {/* Tags */}
          <div className={styles.tags}>
            {recipeTags.map((t) => (
              <Tag key={t.id} disabled label={t.label} />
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

            <DifficultyHats difficulty={recipe.difficulty} className={styles.difficultyWrapper} />

            <Rating
              rating={recipe.averageQuality}
              totalReviews={recipe.reviewCount}
              className={styles.ratingWrapper}
            />
          </div>
        </div>

        <Button onClick={handleAddRecipetoSession} disabled={!isPublished}>
          Ajouter à la session
        </Button>

        {/* Details slider */}
        <section className={styles.detailsSlider}>
          <div className={styles.detailsSliderElements}>
            <DetailsSlider
              activeTab={activeTab}
              onTabChange={handleTabChange}
              tabs={
                isPublished
                  ? undefined
                  : [
                      { id: 'ingredients', label: 'Ingrédients' },
                      { id: 'etapes', label: 'Étapes' },
                    ]
              }
            />
            {/* Ingredients */}
            {activeTab === 'ingredients' && Array.isArray(recipe.ingredients) && (
              <section>
                <ul className={styles.ingredients}>
                  {scaledIngredients.map((ing, idx) => (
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

            {/* Reviews tab */}
            {activeTab === 'avis' && (
              <>
                <Button
                  variant="secondary"
                  onClick={() => {
                    reviewFormRef.current?.showModal();
                  }}
                >
                  Je donne mon avis
                </Button>
                <section className={styles.reviews}>
                  {/* Error message */}
                  {reviewsError && (
                    <div className={styles.reviewsError}>
                      <p>{reviewsError}</p>
                      <button onClick={clearError}>Fermer</button>
                    </div>
                  )}

                  {/* Loading state */}
                  {reviewsLoading && (
                    <p className={styles.reviewsLoading}>Chargement des avis...</p>
                  )}

                  {/* Empty state (only when NOT loading) */}
                  {!reviewsLoading && !reviewsError && reviews.length === 0 && (
                    <p className={styles.noReviews}>Aucun avis pour le moment.</p>
                  )}

                  {/* Reviews list */}
                  {!reviewsLoading && reviews.length > 0 && (
                    <div className={styles.reviewsList}>
                      {reviews.map((review) => {
                        return (
                          <ReviewCard
                            key={review.reviewsId}
                            reviewId={review.reviewsId}
                            author={review.author}
                            createdAt={review.createdAt}
                            rating={review.qualityRating}
                            difficulty={review.perceivedDifficulty}
                            comment={review.comment || ''}
                            getRecipeActions={getReviewActions}
                            recipeId={numericId}
                            isHidden={review.isHidden}
                            isDeleted={review.isDeleted}
                            isEdited={review.isEdited}
                            updatedAt={review.updatedAt}
                          />
                        );
                      })}
                    </div>
                  )}

                  <FormReview
                    ref={reviewFormRef}
                    recipeId={numericId}
                    // onClose={() => reviewFormRef?.current.onClose()}
                  />
                </section>
              </>
            )}
          </div>

          {/* FormSignaler modal */}
          {isPublished && user?.userId !== recipe.author?.id && (
            <div className={styles.signaler}>
              <Triangle className={styles.triangle} />

              {/* Bouton pour signaler la recette */}
              <button onClick={() => openSignalDialog()}>Signaler cette recette</button>
            </div>
          )}
          {isPublished && (
            <FormSignaler
              ref={recipeSignalerRef}
              type="recipe"
              targetId={numericId}
              authorId={recipe.author?.id}
              onClose={() => recipeSignalerRef.current?.close()}
            />
          )}
        </section>
      </section>
    </div>
  );
};

export default RecipeDetails;
