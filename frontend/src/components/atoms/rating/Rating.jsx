import { Star } from 'lucide-react';
import styles from './Rating.module.css';

/**
 * Rating Component
 * Displays average recipe rating with number of reviews
 *
 * @param {object} props
 * @param {number} props.rating - Average rating (e.g. 4.5)
 * @param {number} props.totalReviews - Total number of reviews
 * @returns {JSX.Element}
 *
 * @todo Replace hardcoded values with store props
 *
 * @example
 * <Rating rating={4.5} totalReviews={23} />
 */
const Rating = ({ rating, totalReviews }) => {
  // TODO: remove hardcoded variable

  return (
    <div className={styles.rating}>
      <div className={styles.reviews}>
        <p>{rating}</p>
        <span className={styles.star}>
          <Star fill="var(--color-primary-500)" color="var(--color-primary-500)" />
        </span>
      </div>
      <div>
        <p className="caption">( {totalReviews} avis )</p>
      </div>
    </div>
  );
};

export default Rating;
