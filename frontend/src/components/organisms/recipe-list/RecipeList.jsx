import RecipeCard from '@/components/molecules/recipe-card/RecipeCard';
import styles from './RecipeList.module.css';

/**
 * Wrapper component for displaying recipes list
 *
 * @param {object} props
 * @param {Array} props.recipes
 * @param {function} [props.getActions] - Optional function returning action labels per recipe
 * @param {function} [props.onAction] - Optional callback: onAction(actionLabel, recipeId)
 * @returns {JSX.element}
 */
const RecipeList = ({ recipes, getActions, onAction }) => {
  return (
    <div className={styles.recipeList}>
      {recipes.map((recipe) => (
        <RecipeCard
          key={recipe?.id}
          recipe={recipe}
          actions={getActions?.(recipe)}
          onAction={onAction}
        />
      ))}
    </div>
  );
};

export default RecipeList;
