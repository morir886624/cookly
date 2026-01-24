import RecipeCard from '@/components/molecules/recipe-card/RecipeCard';
import styles from './RecipeList.module.css';

/**
 * Wrapper component for displaying recipes list
 *
 * @param {object} props
 * @param {Array} props.recipes
 * @returns {JSX.element}
 */
const RecipeList = ({ recipes }) => {
  return (
    <div className={styles.recipeList}>
      {recipes.map((recipe) => (
        <RecipeCard key={recipe?.id} recipe={recipe} />
      ))}
    </div>
  );
};

export default RecipeList;
