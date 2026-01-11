import { Star } from 'lucide-react';
import styles from './Rating.module.css';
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
