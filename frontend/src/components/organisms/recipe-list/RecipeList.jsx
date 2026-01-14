import RecipeCard from '@/components/molecules/recipe-card/RecipeCard';
import styles from './RecipeList.module.css';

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
