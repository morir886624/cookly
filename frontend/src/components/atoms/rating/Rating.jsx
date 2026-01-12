import { Star } from 'lucide-react';
import styles from './Rating.module.css';

/**
 * Rating Component
 * Displays average recipe rating with number of reviews
 * 
 * @param {number} rating - Average rating (e.g. 4.5)
 * @param {number} totalReviews - Total number of reviews
 * @returns {JSX.Element}
 * 
 * @todo Replace hardcoded values with store props
 * 
 * @example
 * <Rating rating={4.5} totalReviews={23} />
 */
const Rating = () => {
  // TODO: remove hardcoded variable
  const rating = 4;
  const totalReviws = 23;
  return (
    <div className={styles.rating}>
      <div className={styles.reviews}>
        <p>{rating}</p>
        <span className={styles.star}>
          <Star fill="var(--color-primary-500)" color="var(--color-primary-500)" />
        </span>
      </div>
      <div>
        <p className="caption">( {totalReviws} avis )</p>
      </div>
    </div>
  );
};

export default Rating;
