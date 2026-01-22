
// src/components/molecules/recipe-review/ReviewCard.jsx
import { Star, User } from 'lucide-react';
import Stars from '@/components/atoms/stars/Star';
import DifficultyHats from '@/components/atoms/difficulty-hats/DifficultyHats';
import styles from './ReviewCard.module.css';
import { NavLink } from 'react-router-dom';

const ReviewCard = ({
    id,
    author,
    createdAt,
    rating,
    difficulty,
    comment,
}) => {
    const formattedDate = formatDate(createdAt);

    return (
        <article className={styles.card}>
            <section className={styles.header}>
                <div className={styles.author}>
                    <User className={styles.userIcon} />
                    <span>{author || 'Utilisateur'}</span>
                </div>
                <NavLink to={`/signaler/${id}`} className={styles.signaler}>Signaler</NavLink>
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
