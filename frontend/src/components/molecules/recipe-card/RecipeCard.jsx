import { ChevronRight } from 'lucide-react';
import styles from './RecipeCard.module.css';
import DifficultyHats from '@/components/atoms/difficulty-hats/DifficultyHats';
import Rating from '@/components/atoms/rating/Rating';
import FavoriteHeart from '@/components/atoms/favorite-heart/FavoriteHeart';
import Badge from '@/components/atoms/badge/Badge';
import { useNavigate } from 'react-router-dom';
import ActionsPopover from '../actions-popover/ActionsPopover';
import { getRecipePlaceholder } from '@/utils/recipePlaceholders';
import { cloudinarySrcset, cloudinaryUrl } from '@/utils/cloudinaryUrl';
import { useRef } from 'react';
import ConfirmModal from '../confirm-modal/ConfirmModal';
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
 * @param {number} props.closeSignal
 * @param {boolean} props.isAdmin
 * @param {string} props.status - Status of recipices
 *
 * @returns {JSX.Element} Recipe card
 */
const RecipeCard = ({
  recipe,
  actions,
  onAction,
  hideDetails = false,
  closeSignal,
  isAdmin = false,
  status,
}) => {
  const deleteModalRef = useRef(null);
  const navigate = useNavigate();
  const handleClick = () => {
    navigate(`/recipes/${recipe.id}`);
  };

  const handleAction = (actionLabel, recipeId) => {
    if (actionLabel === 'Supprimer') {
      deleteModalRef.current?.showModal();
      return;
    }
    onAction?.(actionLabel, recipeId);
  };

  const handleConfirmDelete = () => {
    onAction?.('Supprimer', recipe.id);
  };
  const photoSrc = recipe?.photoUrl || getRecipePlaceholder(recipe?.tagIds || []);

  return (
    <div className={styles.recipecard}>
      <div className={styles.photo}>
        <img
          src={cloudinaryUrl(photoSrc, { width: 400, height: 200 })}
          srcSet={cloudinarySrcset(photoSrc, [200, 400], { height: 200 })}
          sizes="(min-width: 768px) 30vw, 20vw"
          alt={recipe?.title || 'Photo de la recette courante'}
        ></img>
      </div>
      <div className={styles.core}>
        <div className={styles.description}>
          <h2 className={styles.heading}>
            {recipe?.title || 'Erreur de chargement'}
            {recipe?.isPendingVersion ? ' (version en attente)' : ''}
          </h2>
          <div className={styles.difficultyWrapper}>
            <DifficultyHats difficulty={recipe.difficulty} />
          </div>
          <div className={styles.separator}></div>
          {!isAdmin ? (
            <div className={styles.ratingWrapper}>
              <Rating
                rating={recipe.averageQuality} // ← Extract from recipe
                totalReviews={recipe.reviewCount}
              />
            </div>
          ) : (
            <div>
              Par {recipe.author.pseudonyme}
              {/* Text for pendding recipe */}
              {status == 'pending' && (
                <>
                  {recipe?.updatedAt
                    ? ' - Modifier le ' + new Date(recipe.updatedAt).toLocaleDateString('frR')
                    : ' - Soumise le ' + new Date(recipe.createdAt).toLocaleDateString('fFR')}
                </>
              )}
              {/* Text for hidden recipe */}
              {status == 'hidden' && (
                <>
                  {/* 
              TODO : récupérer les informations venant de recipe_report 
              */}
                  <p>
                    Masquée le {/*created_at*/} par {/*user_id*/}
                  </p>
                  <p>Motif : {/*reason*/}</p>
                  <p>Délai : {/*15j - created_at*/}</p>
                </>
              )}
            </div>
          )}

          {!hideDetails && (
            <>
              <div className={styles.favoriteWrapper}>
                <FavoriteHeart recipeId={recipe.id} />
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
            onAction={handleAction}
            closeSignal={closeSignal}
          />
        ) : (
          <button onClick={handleClick} className={styles.action}>
            <ChevronRight />
          </button>
        )}

        <ConfirmModal
          ref={deleteModalRef}
          title="Supprimer la recette"
          message={`Voulez-vous vraiment supprimer "${recipe?.title}" ? Cette action est irréversible.`}
          confirmText="Supprimer"
          cancelText="Annuler"
          variant="danger"
          onConfirm={handleConfirmDelete}
          onCancel={() => deleteModalRef.current?.close()}
        />
      </div>
    </div>
  );
};

export default RecipeCard;
