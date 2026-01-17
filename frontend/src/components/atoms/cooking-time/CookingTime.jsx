import { Clock4 } from 'lucide-react';
import styles from './CookingTime.module.css';
/**
 * Simple component for displaying cooking time
 * @param {object} props
 * @param {string} props.cookingTime
 * @returns {JSX.element}
 *
 * @example
 *
 * <CookingTime cookingTime={cookingTime} />
 */
const CookingTime = ({ cookingTime }) => {
  return (
    <div className={styles.cookingTime}>
      <div className={styles.top}>
        <div className={styles.clock}>
          <Clock4 />
        </div>
        <p> {cookingTime} </p>
      </div>
      <p className="caption">Temps de cuisson</p>
    </div>
  );
};

export default CookingTime;
