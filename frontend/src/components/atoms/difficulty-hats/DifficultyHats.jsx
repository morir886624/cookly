import { ChefHat } from 'lucide-react';
import styles from './DifficultyHats.module.css';

/**
 * DifficultyHats Component
 * Displays recipe difficulty level with chef hats
 *
 * @param {number} difficulty - Difficulty level (1-3)
 * @returns {JSX.Element}
 */
const DifficultyHats = ({ difficulty = 1}) => {
  const isFilled = (hatIndex) => hatIndex < difficulty;

  return (
    <div className={styles.difficultyhats}>
      <div className={styles.hats}>
        <ChefHat className={isFilled(0) ? styles.filled : ''} />
        <ChefHat className={isFilled(1) ? styles.filled : ''} />
        <ChefHat className={isFilled(2) ? styles.filled : ''} />
      </div>
      <p className="caption">Difficulté</p>
    </div>
  );
};

export default DifficultyHats;
