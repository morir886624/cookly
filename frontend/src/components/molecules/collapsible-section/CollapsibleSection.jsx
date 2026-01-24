import { Triangle } from 'lucide-react';
import styles from './CollapsibleSection.module.css';

/**
 * Collapsible section component - expandable/closable with lazy loading support
 *
 * @param {object} props
 * @param {string} props.title - Section title
 * @param {number} props.count - Item count to display
 * @param {React.ReactNode} props.children - Content to display when expanded
 * @param {function} [props.onClose] - Callback when details element closes
 *
 * @returns {JSX.Element}
 */
const CollapsibleSection = ({ title, count, children, onClose }) => {
  return (
    <details
      className={styles.collapsibleSection}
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
      <div className={styles.list}>{children}</div>
    </details>
  );
};

export default CollapsibleSection;
