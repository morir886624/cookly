import { ChevronRight } from 'lucide-react';
import styles from './RecipeCard.module.css';
import DifficultyHats from '@/components/atoms/difficulty-hats/DifficultyHats';
import Rating from '@/components/atoms/rating/Rating';
import FavoriteHeart from '@/components/atoms/favorite-heart/FavoriteHeart';
import Badge from '@/components/atoms/badge/Badge';
import { useNavigate } from 'react-router-dom';
//TODO: Check logic for choosibng declared vs perceived difficulty
const RecipeCard = ({ recipe }) => {
  const navigate = useNavigate();
  const handleClick = () => {
    navigate(`/recipes/${recipe.id}`);
  };
  return (
    <div className={styles.recipecard}>
      <div className={styles.photo}>
        <img
          src={recipe?.photoUrl || 'https://picsum.photos/200/300'}
          alt={recipe?.title || 'test'}
        ></img>
      </div>
      <div className={styles.description}>
        <h2 className={styles.heading}>{recipe?.title || 'Placeholder'}</h2>

        <div className={styles.difficultyWrapper}>
          <DifficultyHats difficulty={recipe.declaredDifficulty} />
        </div>
        <div className={styles.ratingWrapper}>
          <Rating
            rating={recipe.averageQuality} // ← Extract from recipe
            totalReviews={recipe.reviewCount}
          />
        </div>

        <div className={styles.favoriteWrapper}>
          <FavoriteHeart />
        </div>
        <div className={styles.separator}></div>
        <div className={styles.badgeWrapper}>
          <Badge isOfficial={recipe.isOfficial} isSponsored={recipe.isSponsored} />
        </div>
      </div>
      <button onClick={handleClick} className={styles.action}>
        <ChevronRight />
      </button>
    </div>
  );
};

export default RecipeCard;
