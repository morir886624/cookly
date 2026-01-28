// src/pages/RecipeDetails.jsx
import styles from './RecipeDetails.module.css';
import { useEffect, useState } from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { useRecipeStore } from '@/stores/recipeStore';
import { useReviewStore } from '@/stores/reviewStore';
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
import ReviewCard from '@/components/molecules/recipe-review/ReviewCard';
import { fetchRecipeById } from '@/services/api';
import FormSignaler from '@/components/molecules/form-signaler/FormSignaler';
import FormReview from '@/components/molecules/form-review/FormReview';


/**
 * RecipeDetails Page Component
 */
const RecipeDetails = () => {
  const { id } = useParams();
  const numericId = Number(id);
  // ---------------------- Recipe Store ----------------------

  const tags = useRecipeStore((s) => s.tags);
  // ---------------------- Review Store ----------------------
  const reviewsByRecipe = useReviewStore((s) => s.reviewsByRecipe);
  const reviewsLoading = useReviewStore((s) => s.loading);
  const reviewsError = useReviewStore((s) => s.error);
  const fetchReviews = useReviewStore((s) => s.fetchReviews);
  const clearError = useReviewStore((s) => s.clearError);
  const [showForm, setShowForm] = useState(false);
  const [signalType, setSignalType] = useState('recette');

  // ---------------------- Fprm review state ----------------------
  const [showReviewForm, setShowReviewForm] = useState(false);


  // Get reviews for this recipe
  const reviews = reviewsByRecipe[numericId] || [];

  const [recipe, setRecipe] = useState([]);
  const [recipeTags, setRecipeTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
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
  }, [numericId, tags]);

  const navigate = useNavigate();
  const { addRecipeToSession } = useSessionStore();

  const handleClick = () => {
    navigate(-1);
  };


  // ---------------------- Local state ----------------------
  const [portions, setPortions] = useState(() =>
    Number.isFinite(recipe?.defaultServings) ? recipe.defaultServings : 1
  );

  const [activeTab, setActiveTab] = useState('ingredients');

  /**
   * Sync portions when navigating between recipes.
   */
  useEffect(() => {
    const next = Number.isFinite(recipe?.defaultServings) ? recipe.defaultServings : 1;
    setPortions(next);
  }, [recipe?.defaultServings]);

  /**
   * Fetch reviews when the "avis" tab is activated
   */
  useEffect(() => {
    if (activeTab === 'avis' && numericId) {
      fetchReviews(numericId);
    }
  }, [activeTab, numericId, fetchReviews]);

  // ---------------------- Computed values ----------------------
  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleInc = () => setPortions((p) => p + 1);
  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleDec = () => setPortions((p) => (p > 1 ? p - 1 : 1));

  // eslint-disable-next-line jsdoc/require-jsdoc
  const formatMinutes = (m) => `${Number(m ?? 0)} min`;
  const preparationTimeStr = formatMinutes(recipe.preparationTime);

  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleAddRecipetoSession = () => {
    addRecipeToSession(recipe, portions);
    toast.info('Recette ajoutée a la session');
  };


  const handleSignalClick = (type) => {
    setSignalType(type);
    setShowForm(true);
  };

  // ---------------------- Early returns ----------------------
  if (loading) return <p>Chargement</p>;
  if (error) return <p>Erreur: {error}</p>;
  if (!recipe) return <p>Recette non trouvée</p>;

  // ---------------------- Render ----------------------
  return (
    <section>
      {/* Hero image */}
      <div className={styles.imageHero}>
        {(recipe.photoUrl || recipe.image) && (
          <img src={recipe.photoUrl ?? recipe.image} alt={recipe.title} />
        )}
      </div>

      {/* Header section */}
      <section className={styles.sectionHero}>
        <div className={styles.icons}>
          <button onClick={handleClick} aria-label="Close recipe" className={styles.buttonClose}>
            <Undo2 />
          </button>
          <Badge isOfficial={recipe.isOfficial} size="medium" isApproved={recipe.isApproved} />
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

            <DifficultyHats difficulty={recipe.difficulty} className={styles.difficultyWrapper} />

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

            {/* Reviews tab */}
            {activeTab === 'avis' && (
              <>
                <Button 
                variant="secondary"
                onClick={() => setShowReviewForm(true)}
                >Je donne mon avis</Button>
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
                            id={review.id}
                            author={
                              recipe.author?.pseudonyme || recipe.author?.name || 'Utilisateur'
                            }
                            createdAt={review.createdAt}
                            rating={review.qualityRating || 0}
                            difficulty={review.perceivedDifficulty || 0}
                            comment={review.commentText || ''}
                            onSignal={handleSignalClick}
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
          <div className={styles.signaler}>
            <Triangle className={styles.triangle} />

            {/* Bouton pour signaler la recette */}
            <button onClick={() => handleSignalClick('recette')}>
              Signaler cette recette
            </button>

            {/* Affichage conditionnel du formulaire */}
            {showForm && (
              <FormSignaler 
              type={signalType} 
              onClose={() => setShowForm(false)}
              recipeId={numericId}
              userId={recipe.author?.id} 
              />
            )}
          </div>

        </section>
      </section>
    </section>
  );
};

export default RecipeDetails;
