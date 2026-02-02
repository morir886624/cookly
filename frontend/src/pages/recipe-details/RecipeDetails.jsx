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

  // ---------------------- Auth Store ----------------------
  const { user } = useLoginStore();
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
  const { addRecipeToSession } = useSessionStore();

  // ---------------------- FormSignaler states ----------------------
  /** @type {React.MutableRefObject<HTMLDialogElement|null>} Reference to signal recipe modal dialog */
  const recipeSignalerRef = useRef(null);

  // ---------------------- Form review state ----------------------
  /** @type {[boolean, Function]} Controls visibility of review submission form */
  const [showReviewForm, setShowReviewForm] = useState(false);

  /** @type {Array} Reviews for current recipe from store */
  const reviews = reviewsByRecipe[numericId] || [];

  // ---------------------- Recipe State ----------------------
  /** @type {[object, Function]} Current recipe data */
  const [recipe, setRecipe] = useState([]);

  /** @type {[Array, Function]} Tags associated with current recipe */
  const [recipeTags, setRecipeTags] = useState([]);

  /** @type {[boolean, Function]} Loading state for recipe fetch */
  const [loading, setLoading] = useState(true);

  /** @type {[string|null, Function]} Error message if recipe fetch fails */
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

  // ---------------------- Local state ----------------------
  /**
   * Current portions selected by user
   * Initialized with recipe's default servings or 1 if not available
   * @type {[number, Function]}
   */
  const [portions, setPortions] = useState(() =>
    Number.isFinite(recipe?.defaultServings) ? recipe.defaultServings : 1
  );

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
    const next = Number.isFinite(recipe?.defaultServings) ? recipe.defaultServings : 1;
    setPortions(next);
  }, [recipe?.defaultServings]);

  // ---------------------- Handlers ----------------------

  /**
   * Navigate back to previous page
   */
  const handleGoback = () => navigate(-1);

  /**
   * Increment portions counter
   */
  const handleInc = () => setPortions((p) => p + 1);

  /**
   * Decrement portions counter (minimum 1)
   */
  const handleDec = () => setPortions((p) => (p > 1 ? p - 1 : 1));

  /**
   * Format minutes to display string
   * @param {number} m - Number of minutes
   * @returns {string} Formatted string (e.g., "30 min")
   */
  const formatMinutes = (m) => `${Number(m ?? 0)} min`;

  /** @type {string} Formatted preparation time string */
  const preparationTimeStr = formatMinutes(recipe.preparationTime);

  /**
   * Handle tab change in details slider
   * @param {string} tab - Tab identifier ('ingredients', 'etapes', 'avis')
   */
  const handleTabChange = (tab) => setActiveTab(tab);

  /**
   * Add recipe to shopping session with current portions
   */
  const handleAddRecipetoSession = () => {
    addRecipeToSession(recipe, portions);
    toast.info('Recette ajoutée a la session');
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

  // ---------------------- Render ----------------------
  return (
    <div className={styles.recipeDetails}>
      {/* Hero image */}
      <div className={styles.imageHero}>
        {(recipe.photoUrl || recipe.image) && (
          <img src={recipe.photoUrl ?? recipe.image} alt={recipe.title} />
        )}
      </div>

      {/* Header section */}
      <section className={styles.sectionHero}>
        <div className={styles.icons}>
          <button onClick={handleGoback} aria-label="Close recipe" className={styles.buttonClose}>
            <Undo2 />
          </button>
          <Badge isOfficial={recipe.isOfficial} size="medium" isApproved={recipe.isApproved} />
          <span className={styles.favorite}>
            <FavoriteHeart recipeId={numericId} />
          </span>
        </div>

        <div className={styles.heroRecette}>
          {/* Tags */}
          <div className={styles.tags}>
            {recipeTags.map((t) => (
              <Tag key={t.id} label={t.label} isActive={true} />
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

        <Button onClick={handleAddRecipetoSession}>Ajouter à la session</Button>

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

            {/* Reviews tab */}
            {activeTab === 'avis' && (
              <>
                <Button variant="secondary" onClick={() => setShowReviewForm(true)}>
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
                            key={review.id}
                            reviewId={review.id}
                            author={review.author}
                            createdAt={review.createdAt}
                            rating={review.qualityRating || 0}
                            difficulty={review.perceivedDifficulty || 0}
                            comment={review.comment || ''}
                          />
                        );
                      })}
                    </div>
                  )}
                  {showReviewForm && (
                    <FormReview
                      difficulty={recipe.difficulty}
                      onClose={() => setShowReviewForm(false)}
                    />
                  )}
                </section>
              </>
            )}
          </div>

          {/* FormSignaler modal */}
          {user?.userId !== recipe.author?.id && (
            <div className={styles.signaler}>
              <Triangle className={styles.triangle} />

              {/* Bouton pour signaler la recette */}
              <button onClick={() => openSignalDialog()}>Signaler cette recette</button>
            </div>
          )}
          <FormSignaler
            ref={recipeSignalerRef}
            type="recipe"
            targetId={numericId}
            authorId={recipe.author?.id}
            onClose={() => recipeSignalerRef.current?.close()}
          />
        </section>
      </section>
    </div>
  );
};

export default RecipeDetails;
