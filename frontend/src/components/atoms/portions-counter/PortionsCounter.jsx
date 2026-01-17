import { Minus, Plus } from 'lucide-react';
import styles from './PortionsCounter.module.css';

/**
 * PortionsCounter Atom Component
 *
 * A simple increment/decrement counter for recipe portions.
 * Used in RecipeDetailsPage and SessionPage to adjust quantities.
 *
 * @param {object} props
 * @param {number} props.portions - Current portion count (must be > 0)
 * @param {Function} props.onIncrement - Called when user clicks + button
 * @param {Function} props.onDecrement - Called when user clicks - button
 *
 * @returns {JSX.Element}
 *
 * @example
 * <PortionsCounter
 *   portions={8}
 *   onIncrement={() => setRecipePortions(1, 9)}
 *   onDecrement={() => setRecipePortions(1, 7)}
 * />
 */
const PortionsCounter = ({ portions, onIncrement, onDecrement }) => {
  return (
    <div className={styles.portionsCounter}>
      <div className={styles.controls}>
        <button
          type="button"
          onClick={onDecrement}
          className={styles.button}
          aria-label="Réduire les portions"
        >
          <Minus />
        </button>
        <p className={styles.portionsDisplay}>{portions}</p>
        <button
          type="button"
          onClick={onIncrement}
          className={styles.button}
          aria-label="Augmenter les portions"
        >
          <Plus />
        </button>
      </div>
      <p className={`${styles.label} caption`}>Portions</p>
    </div>
  );
};

export default PortionsCounter;
