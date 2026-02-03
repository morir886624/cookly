// src/components/molecules/recipe-review/ReviewCard.jsx
import { User } from 'lucide-react';
import Stars from '@/components/atoms/stars/Star';
import DifficultyHats from '@/components/atoms/difficulty-hats/DifficultyHats';
import styles from './ReviewCard.module.css';
import { useRef } from 'react';
import FormSignaler from '../form-signaler/FormSignaler';
import useLoginStore from '@/stores/loginStore';

/**
   * ReviewCard Component
   *
   * Displays a user review with author, date, rating, difficulty, and
  comment.
   * Manages its own signal dialog for reporting the review.
   *
   * @component
   * @param {object} props - Component properties.
   * @param {number|string} props.reviewId - Unique identifier for the review.
   * @param {string} props.author - Name or pseudonym of the review author.
   * @param {string} props.createdAt - ISO date string for review creation.
   * @param {number} props.rating - Quality rating (0 to 5).
   * @param {number} props.difficulty - Perceived difficulty level (0 to 3).
   * @param {string} props.comment - Review text.
   * @returns {JSX.Element} A card displaying review details.
   */
const ReviewCard = ({ reviewId, author, createdAt, rating, difficulty, comment }) => {
  const reviewSignalerRef = useRef(null);
  const user = useLoginStore((s) => s.user);
  // console.log({ author, id });
  if (!author) return;

  const { authorId, pseudonyme, name } = author;
  const openSignalDialog = () => {
    if (reviewSignalerRef.current) {
      reviewSignalerRef.current.showModal();
    }
  };

  const formattedDate = formatDate(createdAt);
  console.log('Review id from review card :', reviewId);
  console.log('USer from reviewcard :', user);

  return (
    <>
      <article className={styles.card}>
        <section className={styles.header}>
          <div className={styles.author}>
            <User className={styles.userIcon} />
            <span>{pseudonyme || name || 'Utilisateur'}</span>
          </div>

          {user?.userId !== authorId ? (
            <button className={styles.signaler} onClick={openSignalDialog}>
              Signaler
            </button>
          ) : (
            <span className={styles.placeholder}>Vos contenus (ajouter actions popover ici)</span>
          )}
        </section>
        <div className={styles.date}>{formattedDate && <p>{formattedDate}</p>}</div>
        <div className={styles.RatingDifficulty}>
          <Stars rating={rating} totalReviews={0} />
        </div>
        <div className={`${styles.RatingDifficulty} ${styles.paddingBottom}`}>
          {Number.isFinite(difficulty) && <DifficultyHats difficulty={difficulty} />}
        </div>
        <section>
          <hr className={styles.divider} />
          {comment && <p className={styles.comment}>{comment}</p>}
        </section>
      </article>
      {/* FormSignaler modal for this review */}
      <FormSignaler
        ref={reviewSignalerRef}
        type="review"
        targetId={reviewId}
        authorId={authorId}
        onClose={() => reviewSignalerRef.current?.close()}
      />
    </>
  );
};

export default ReviewCard;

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
