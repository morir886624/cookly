import { formatQuantity } from '@/utils/formatting';
import styles from './IngredientListItem.module.css';

/**
 * IngredientListItem Atom Component
 *
 * Displays ingredient with name, quantity, and unit.
 * Works in both recipe details (read-only) and shopping lists (interactive with checkbox).
 *
 * @param {object} props
 * @param {string} props.name - Ingredient name (e.g., "Pâtes")
 * @param {number} props.quantity - Quantity (already scaled for context)
 * @param {string} props.unit - Unit (e.g., "g", "ml", "pièce")
 * @param {boolean} [props.showCheckbox=false] - Show checkbox (shopping list mode)
 * @param {boolean} [props.isChecked=false] - Checkbox state (controlled by parent)
 * @param {Function} [props.onCheck] - Called when checkbox toggled (receives boolean)
 *
 * @returns {JSX.Element}
 *
 * @example
 * // Recipe detail (read-only)
 * <IngredientListItem name="Pâtes" quantity={400} unit="g" />
 *
 * // Shopping list (interactive, entire item clickable)
 * <IngredientListItem
 *   name="Pâtes"
 *   quantity={800}
 *   unit="g"
 *   showCheckbox={true}
 *   isChecked={checkedIds.has(id)}
 *   onCheck={(checked) => updateChecked(id, checked)}
 * />
 */
const IngredientListItem = ({
  name,
  quantity,
  unit,
  showCheckbox = false,
  isChecked = false,
  onCheck,
}) => {
  // Read-only mode (recipe details)
  if (!showCheckbox) {
    return (
      <li className={styles.ingredientListItem}>
        <div className={styles.leftSection}>
          <p className={styles.name}>{name}</p>
        </div>
        <div className={styles.rightSection}>
          <p>{formatQuantity(quantity)}</p>
          <p>{unit}</p>
        </div>
      </li>
    );
  }

  // Interactive mode (shopping list) - wrapped in label for full clickability
  return (
    <li>
      <label
        className={`${styles.ingredientLabel} ${styles.ingredientListItem} ${isChecked ? styles.checked : ''}`}
      >
        <div className={styles.leftSection}>
          <input
            type="checkbox"
            checked={isChecked}
            onChange={(e) => onCheck(e.target.checked)}
            className={styles.checkbox}
            aria-label={`Mark ${name} as ${isChecked ? 'purchased' : 'not purchased'}`}
          />
          <p className={styles.name}>{name}</p>
        </div>
        <div className={styles.rightSection}>
          <p>{formatQuantity(quantity)}</p>
          <p>{unit}</p>
        </div>
      </label>
    </li>
  );
};

export default IngredientListItem;
