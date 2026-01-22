import { ChevronRight } from 'lucide-react';
import styles from './RecipeCard.module.css';
import DifficultyHats from '@/components/atoms/difficulty-hats/DifficultyHats';
import Rating from '@/components/atoms/rating/Rating';
import FavoriteHeart from '@/components/atoms/favorite-heart/FavoriteHeart';
import Badge from '@/components/atoms/badge/Badge';
import { useNavigate } from 'react-router-dom';
import ActionsPopover from '../actions-popover/ActionsPopover';
import { useEffect, useState } from 'react';
//TODO: Check logic for choosibng declared vs perceived difficulty

/**
 * Recipe card component - displays recipe info with conditional actions menu
 *
 * Shows recipe photo, title, difficulty, rating, and either:
 * - Chevron button for navigation (default)
 * - 3-dots actions menu when actions array is provided
 *
 * @param {object} props
 * @param {object} props.recipe - Recipe object with id, title, photoUrl, etc.
 * @param {string[]} [props.actions] - Array of action labels (e.g. ['Voir', 'Modifier'])
 * @param {function} [props.onAction] - Callback when action clicked: onAction(actionLabel, recipeId)
 * @param {boolean} [props.hideDetails=false] - Hide favorite and badge (for MyRecipes context)
 * @param {function} props.onDetailsClose - Passed from CollapsibleSection to close popover actions menu
 *
 * @returns {JSX.Element} Recipe card
 */
const RecipeCard = ({ recipe, actions, onAction, hideDetails = false, onDetailsClose }) => {
  const navigate = useNavigate();
  const handleClick = () => {
    navigate(`/recipes/${recipe.id}`);
  };

  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  useEffect(() => {
    // TODO: keep an eye on iy
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsPopoverOpen(false);
  }, [onDetailsClose]);
  return (
    <div className={styles.recipecard}>
      <div className={styles.photo}>
        <img src={recipe?.photoUrl} alt={recipe?.title || 'Pas de photo à afficher'}></img>
      </div>
      <div className={styles.core}>
        <div className={styles.description}>
          <h2 className={styles.heading}>{recipe?.title || 'Erreur de chargement'}</h2>
          <div className={styles.difficultyWrapper}>
            <DifficultyHats difficulty={recipe.declaredDifficulty} />
          </div>
          <div className={styles.separator}></div>
          <div className={styles.ratingWrapper}>
            <Rating
              rating={recipe.averageQuality} // ← Extract from recipe
              totalReviews={recipe.reviewCount}
            />
          </div>

          {!hideDetails && (
            <>
              <div className={styles.favoriteWrapper}>
                <FavoriteHeart />
              </div>
              <div className={styles.badgeWrapper}>
                <Badge isOfficial={recipe.isOfficial} isSponsored={recipe.isSponsored} />
              </div>
            </>
          )}
        </div>
        {actions ? (
          <ActionsPopover
            actions={actions}
            entityId={recipe.id}
            onAction={onAction}
            isOpen={isPopoverOpen}
            setIsOpen={setIsPopoverOpen}
          />
        ) : (
          <button onClick={handleClick} className={styles.action}>
            <ChevronRight />
          </button>
        )}
      </div>
    </div>
  );
};

export default RecipeCard;
