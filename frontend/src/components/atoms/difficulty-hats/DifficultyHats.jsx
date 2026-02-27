import { ChefHat } from 'lucide-react';
import styles from './DifficultyHats.module.css';

/**
 * DifficultyHats Component
 * Displays or selects recipe difficulty with chef hats
 *
 * @param {object} props
 * @param {number} [props.difficulty=1] - Difficulty level (read-only mode)
 * @param {number} [props.value] - Selected difficulty (interactive mode)
 * @param {(value: number) => void} [props.onChange] - Change handler
 * @param {string} [props.variant='']
 *
 * @returns {JSX.Element}
 */
const DifficultyHats = ({ difficulty = 1, value, onChange, variant = '' }) => {
  // 🔹 priorité à la valeur contrôlée (form)
  const currentValue = value ?? difficulty;

  const isFilled = (index) => index < currentValue;
  const isClickable = typeof onChange === 'function';

  return (
    <div className={`${styles.difficultyhats} ${styles[variant]}`}>
      <div className={styles.hats}>
        {[0, 1, 2].map((index) => (
          <ChefHat
            key={index}
            className={`
              ${isFilled(index) ? styles.filled : ''}
              ${isClickable ? styles.clickable : ''}
            `}
            onClick={isClickable ? () => onChange(index + 1) : undefined}
          />
        ))}
      </div>

      <p className="caption">Difficulté</p>
    </div>
  );
};

export default DifficultyHats;
