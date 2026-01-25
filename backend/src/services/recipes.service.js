import { findValidatedRecipes } from '../repositories/recipes.repository';

/**
 * Fetch all recipes and transform to API format
 * - Converts snake_case DB fields to camelCase
 * - Extracts tags from nested relation
 * - Calculates average ratings from reviews
 * - Transforms author object
 *
 * TODO: Add isFavorite check when user auth is implemented
 */
const fetchValidatedRecipes = async () => {
  const recipes = await findValidatedRecipes();
  console.log(recipes);
  return recipes.map((recipe) => {
    const difficulty =
      recipe.review_count >= 30 ? recipe.average_difficulty : recipe.declared_difficulty;
    return {
      id: recipe.recipe_id,
      title: recipe.title,
      description: recipe.description,
      prepTime: recipe.preparation_time,
      cookTime: recipe.cooking_time,
      defaultServings: recipe.default_servings,
      photoUrl: recipe.photo_url,
      isOfficial: recipe.is_official,
      isSponsored: recipe.is_sponsored,
      difficulty,
      averageQuality: recipe.average_quality,
      reviewCount: recipe.review_count,
      tagIds: recipe.recipe_tags.map((rt) => rt.tag_id),
      author: {
        id: recipe.users.user_id,
        pseudonyme: recipe.users.pseudonyme,
      },
      createdAt: recipe.created_at,
      // TODO: isFavorite: false, // Will be true/false based on logged-in user + user_favorites join}
    };
  });
};

// TODO: add for admin / moderation / draft
// const fetchRecipesByStatus = async (status) => {
//   const recipes = await findRecipesByStatus(status);
// };

export { fetchValidatedRecipes };
