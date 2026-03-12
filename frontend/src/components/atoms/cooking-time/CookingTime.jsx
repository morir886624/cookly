import { Clock4 } from 'lucide-react';
import styles from './CookingTime.module.css';
/**
 * Simple component for displaying cooking time
 * @param {object} props
 * @param {string} props.preparationTime
 * @param {string} props.cookingTime
 * @returns {JSX.element}
 *
 * @example
 *
 * <CookingTime cookingTime={cookingTime} />
 */
const CookingTime = ({ preparationTime, cookingTime }) => {
  return (
    <div className={styles.cookingTime}>
      <div className={styles.clock}>
        <Clock4 />
      </div>
      <div className={styles.time}>
        <div>
          <p className={styles.bold}>Préparation</p>
          <p>{preparationTime} min </p>
        </div>
        <div>
          <p className={styles.bold}>Cuisson</p>
          <p>{cookingTime} min</p>
        </div>
      </div>
    </div>
  );
};

export default CookingTime;
