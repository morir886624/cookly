import { Triangle } from 'lucide-react';
import styles from './CollapsibleSection.module.css';

/**                                                                                              
  * Collapsible section component - expandable/closable with lazy loading support
  *
  *  @param {object} props
  * @param {string} props.title - Section title
  * @param {number} props.count - Item count displayed next to title
  * @param {React.ReactNode} props.children - Grid content displayed when expanded (cards, list
  items, etc.)
  * @param {React.ReactNode} [props.filters] - Optional content rendered above the grid (search
  bars, filters)
  * @param {function} [props.onClose] - Callback fired when the section is collapsed (e.g. to
  dismiss popovers)
  * @param {object} [props.className] - Custom classname passed from a parent for specific case
  * default is empty string
  *  @param {object} [props.variant] - Option to add 'stack' CSS variant to remove grid layout in list
  *
  *
  * @returns {JSX.Element}
*/
const CollapsibleSection = ({
  title,
  count,
  children,
  onClose,
  filters,
  className,
  variant = 'grid',
}) => {
  return (
    <details
      className={`${styles.collapsibleSection} ${className || ''}`}
      onToggle={(e) => {
        if (!e.currentTarget.open) {
          onClose?.();
        }
      }}
    >
      <summary>
        <h2>{`${title} (${count})`}</h2>
        <Triangle />
      </summary>
      {filters && <div className={styles.filters}>{filters}</div>}
      <div className={`${styles.list}  ${styles[variant]}`}>{children}</div>
    </details>
  );
};

export default CollapsibleSection;
