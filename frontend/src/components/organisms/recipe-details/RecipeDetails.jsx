import styles from './RecipeDetails.module.css';
import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useRecipeStore } from '@/stores/recipeStore';
import FavoriteHeart from '@/components/atoms/favorite-heart/FavoriteHeart';
import Badge from '@/components/atoms/badge/Badge';
import DifficultyHats from '@/components/atoms/difficulty-hats/DifficultyHats';
import Rating from '@/components/atoms/rating/Rating';
const RecipeDetails = () => {
  const { id } = useParams();
  const numericId = Number(id);

  // Select needed slices from the store
  const recipes = useRecipeStore((s) => s.recipes);
  const loading = useRecipeStore((s) => s.loading);
  const error = useRecipeStore((s) => s.error);
  const fetchRecipes = useRecipeStore((s) => s.fetchRecipes);
  // Find the recipe directly (no useMemo)
  const recipe = recipes.find((r) => Number(r.id) === numericId);

  // If the recipe is not in store yet (e.g., direct navigation/refresh), fetch the list
  useEffect(() => {
    if (!recipe && !loading && !error) {
      fetchRecipes();
    }
    // We intentionally depend on `recipe`, `loading`, `error`, and `fetchRecipes`
  }, [recipe, loading, error, fetchRecipes]);

  // Loading / error states
  if (loading) return <p>Chargement…</p>;
  if (error) return <p>Erreur : {error}</p>;
  if (!recipe) return <p>Recette introuvable.</p>;

  // Compute total time (fallbacks to 0 if not present)
  const totalTime = (recipe.preparationTime ?? 0) + (recipe.cookingTime ?? 0);


  return (
    <section>
        {(recipe.photoUrl || recipe.image) && (
            <img
                src={recipe.photoUrl ?? recipe.image}
                alt={recipe.title}
                className={styles.imageHero}
            />
        )}


      <section className={styles.sectionHero}>
            <div className={styles.icons}>
                <Badge isOfficial={recipe.isOfficial} isApproved={recipe.isApproved} />
                <FavoriteHeart />
            </div>
            <h1>
                {recipe.title}
            </h1>
            <div className={styles.diffRating}>
                <DifficultyHats 
                    difficulty={recipe.declaredDifficulty}
                    className={styles.difficultyWrapper} />
                <Rating
                    rating={recipe.averageQuality} // ← Extract from recipe
                    totalReviews={recipe.reviewCount}
                    className={styles.ratingWrapper}
                />
            </div> 
      </section>
      {/* ---------- Ingredients ---------- */}
      {Array.isArray(recipe.ingredients) && recipe.ingredients.length > 0 && (
        <section>
          <h2>Ingrédients</h2>
          <ul>
            {recipe.ingredients.map((ing, idx) => {
              // Build a readable line: "400 g — Pâtes"
              const qty =
                ing.quantity != null
                  ? `${ing.quantity}${ing.unit ? ` ${ing.unit}` : ''}`
                  : null;

              return (
                <li key={`${ing.name}-${idx}`}>
                  {ing.name}
                  {qty ? ' — ' : null}
                  {qty ? <strong>{qty}</strong> : null}
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {/* (Optionnel) Étapes */}
      {Array.isArray(recipe.steps) && recipe.steps.length > 0 && (
        <section style={{ marginTop: 16 }}>
          <h2>Étapes</h2>
          <ol>
            {recipe.steps
              .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
              .map((step, idx) => (
                <li key={step.order ?? idx}>{step.description}</li>
              ))}
          </ol>
        </section>
      )}

    </section>
  );
};

export default RecipeDetails;
