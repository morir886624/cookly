import { Star } from 'lucide-react';
import styles from './Star.module.css';

/**
 * Interactive star rating component
 *
 * @param {object} props
 * @param {number} props.rating - Current rating (0–5)
 * @param {(value: number) => void} props.onChange - Rating setter
 *
 * @returns {JSX.Element}
 */

const Stars = ({ rating, onChange }) => {
  const totalStars = 5;

  return (
    <div className={styles.starContainer}>
      <div className={styles.stars}>
        {Array.from({ length: totalStars }).map((_, index) => {
          const value = index + 1;

          return (
            <Star
              key={value}
              className={`${styles.star} ${value <= rating ? styles.filled : styles.empty}`}
              onClick={() => onChange(value)}
            />
          );
        })}
      </div>
      <p className="caption">Votre note</p>
    </div>
  );
};

export default Stars;
