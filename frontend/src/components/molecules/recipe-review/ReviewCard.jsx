
// src/components/molecules/recipe-review/ReviewCard.jsx
import { User } from 'lucide-react';
import Stars from '@/components/atoms/stars/Star';
import DifficultyHats from '@/components/atoms/difficulty-hats/DifficultyHats';
import styles from './ReviewCard.module.css';



/**
 * ReviewCard Component
 *
 * Displays a user review with author, date, rating, difficulty, and comment.
 *
 * @component
 * @example
 * <ReviewCard
 *   id={1}
 *   author="John Doe"
 *   createdAt="2026-01-24T14:30:00Z"
 *   rating={4}
 *   difficulty={2}
 *   comment="Great recipe!"
 *   onSignal={(type) => console.log(type)}
 * />
 *
 * @param {Object} props - Component properties.
 * @param {number|string} props.id - Unique identifier for the review.
 * @param {string} props.author - Name or pseudonym of the review author.
 * @param {string} props.createdAt - ISO date string for review creation.
 * @param {number} props.rating - Quality rating (0 to 5).
 * @param {number} props.difficulty - Perceived difficulty level (0 to 3).
 * @param {string} props.comment - Review text.
 * @param {Function} [props.onSignal] - Callback triggered when "Report" is clicked.
 *
 * @returns {JSX.Element} A card displaying review details.
 */


const ReviewCard = ({
    author,
    createdAt,
    rating,
    difficulty,
    comment,
    onSignal,
}) => {
    const formattedDate = formatDate(createdAt);

    return (
        <article className={styles.card}>
            <section className={styles.header}>
                <div className={styles.author}>
                    <User className={styles.userIcon} />
                    <span>{author || 'Utilisateur'}</span>
                </div>

                <button
                    className={styles.signaler}
                    onClick={() => onSignal('commentaire')}>
                    Signaler
                </button>
            </section>
            <div className={styles.date}>
                {formattedDate && <p >{formattedDate}</p>}
            </div>
            <div className={styles.RatingDifficulty} >
                <Stars rating={rating} totalReviews={0} />
            </div>
            <div className={`${styles.RatingDifficulty} ${styles.paddingBottom}`} >
                {Number.isFinite(difficulty) && (
                    <DifficultyHats difficulty={difficulty} />
                )}
            </div>
            <section>
                <hr className={styles.divider} />
                {comment && <p className={styles.comment}>{comment}</p>}
            </section>
        </article>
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
