// components/review-card/ReviewCard.jsx
import { User } from 'lucide-react';
import { useRef, useState } from 'react';

import Stars from '@/components/atoms/stars/Star';
import DifficultyHats from '@/components/atoms/difficulty-hats/DifficultyHats';
import FormSignaler from '../form-signaler/FormSignaler';
import ActionsPopover from '../actions-popover/ActionsPopover';
import FormReview from '../form-review/FormReview';
import ConfirmModal from '@/components/molecules/confirm-modal/ConfirmModal';

import useLoginStore from '@/stores/loginStore';
import useReviewActions from '@/hooks/useReviewActions';

import styles from './ReviewCard.module.css';

/**
 * ReviewCard Component – Displays a single review with options to edit, delete, or report.
 *
 * @param {object} props
 * @param {number} props.reviewId - ID of the review
 * @param {number} props.recipeId - ID of the related recipe
 * @param {object} props.author - Author info { authorId, pseudonyme, name }
 * @param {string} props.createdAt - ISO date string of review creation
 * @param {number} props.rating - Quality rating (1-5)
 * @param {number} props.difficulty - Perceived difficulty (1-3)
 * @param {string} props.comment - Review comment
 * @param {boolean} props.isHidden
 * @param {boolean} props.isDeleted
 * @param {boolean} props.isEdited
 * @param {boolean} props.updatedAt
 * @returns {JSX.Element}
 */
const ReviewCard = ({
  reviewId,
  recipeId,
  author,
  createdAt,
  rating,
  difficulty,
  comment,
  isHidden,
  isDeleted,
  isEdited,
  updatedAt,
}) => {
  const reviewSignalerRef = useRef(null);
  const editReviewRef = useRef(null);
  const confirmDeleteRef = useRef(null);
  const [optimisticHidden, setOptimisticHidden] = useState(false);

  const isMuted = isHidden || isDeleted || optimisticHidden;

  const user = useLoginStore((s) => s.user);
  const { deleteReview } = useReviewActions();

  const { authorId, pseudonyme, name } = author || {};
  const isOwner = user?.userId === authorId;

  const [isEditing, setIsEditing] = useState(false);

  const openSignalDialog = () => reviewSignalerRef.current?.showModal();

  // ---------------------------------------
  // Actions handler
  // ---------------------------------------
  const handleAction = (action) => {
    if (action === 'Modifier') {
      setIsEditing(true);
      setTimeout(() => editReviewRef.current?.showModal(), 0);
    }

    if (action === 'Supprimer') {
      confirmDeleteRef.current?.showModal();
    }
  };

  // ---------------------------------------
  // Delete confirmation
  // ---------------------------------------
  const handleConfirmDelete = async () => {
    await deleteReview(reviewId, recipeId);
    confirmDeleteRef.current?.close();
  };

  const handleCancelDelete = () => {
    confirmDeleteRef.current?.close();
  };

  const formattedDate = formatDate(createdAt);

  // Optimistic display for admin/modo hiding comments
  const displayComment = optimisticHidden ? '[Commentaire masqué]' : comment;
  const displayRating = optimisticHidden ? null : rating;
  const displayDifficulty = optimisticHidden ? null : difficulty;

  return (
    <>
      <article className={`${styles.card} ${isMuted ? styles.muted : ''}`}>
        <section className={styles.header}>
          <div className={styles.author}>
            <User className={styles.userIcon} />
            <span>{pseudonyme || name || 'Utilisateur'}</span>
          </div>
          {!isMuted &&
            (isOwner ? (
              <ActionsPopover
                actions={['Modifier', 'Supprimer']}
                entityId={reviewId}
                onAction={handleAction}
              />
            ) : (
              <button className={styles.signaler} onClick={openSignalDialog}>
                Signaler
              </button>
            ))}
        </section>

        <div className={styles.date}>
          {formattedDate && <p>{formattedDate}</p>}
          {isEdited && <p className={styles.edited}>Modifié le {formatDate(updatedAt)}</p>}
        </div>

        {displayRating ? (
          <div className={styles.RatingDifficulty}>
            <Stars rating={displayRating} totalReviews={0} />
          </div>
        ) : (
          ''
        )}

        {displayDifficulty ? (
          <div className={`${styles.RatingDifficulty} ${styles.paddingBottom}`}>
            {Number.isFinite(displayDifficulty) && <DifficultyHats difficulty={difficulty} />}
          </div>
        ) : (
          ''
        )}

        <section>
          <hr className={styles.divider} />
          {displayComment && <p className={styles.comment}>{displayComment}</p>}
        </section>
      </article>

      {!isMuted && (
        <>
          {/* Modal SIGNALER */}
          <FormSignaler
            ref={reviewSignalerRef}
            type="review"
            targetId={reviewId}
            authorId={authorId}
            onClose={() => reviewSignalerRef.current?.close()}
            onSuccess={() => {
              if (user?.role === 'admin' || user?.role === 'moderator') {
                setOptimisticHidden(true);
              }
            }}
          />

          {/* Modal EDITION */}
          {isEditing && (
            <FormReview
              ref={editReviewRef}
              mode="edit"
              recipeId={recipeId}
              reviewId={reviewId}
              initialData={{
                rating,
                difficultyRating: difficulty,
                comment,
              }}
              onClose={() => setIsEditing(false)}
            />
          )}

          {/* Modal CONFIRM DELETE */}
          <ConfirmModal
            ref={confirmDeleteRef}
            title="Supprimer l’avis"
            message="Êtes-vous sûr de vouloir supprimer cet avis ? Cette action est définitive."
            confirmText="Supprimer"
            variant="danger"
            onConfirm={handleConfirmDelete}
            onCancel={handleCancelDelete}
          />
        </>
      )}
    </>
  );
};

export default ReviewCard;

/**
 * Format ISO date to "dd/mm/yyyy - HHhMM"
 * @param {string} iso - ISO date string
 * @returns {string}
 */
function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const HH = String(d.getHours()).padStart(2, '0');
  const MM = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} - ${HH}h${MM}`;
}
