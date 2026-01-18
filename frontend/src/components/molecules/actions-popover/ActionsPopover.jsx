import { EllipsisVertical } from 'lucide-react';
import { ACTION_ICONS } from '../../../utils/actionIconsConfig';
import styles from './ActionsPopover.module.css';
import { useEffect, useRef } from 'react';

/**
 * Generic dropdown menu for contextual actions (3-dots menu)
 *
 * Renders a popover with action buttons. Actions are determined by parent
 * based on entity type and status (recipe, user, ingredient, etc).
 *
 * Closes when:
 * - User clicks an action
 * - User clicks outside the popover
 * - Parent details element closes
 *
 * @param {object} props
 * @param {string[]} props.actions - Array of action labels (e.g., ['Modifier', 'Supprimer'])
 * @param {number} props.entityId - ID of the entity (recipe/user/ingredient)
 * @param {function} props.onAction - Callback: onAction(actionLabel, entityId)
 * @param {boolean} props.isOpen - Whether popover is open
 * @param {function} props.setIsOpen - Function to set popover open state
 * @returns {JSX.Element|null} Popover menu or null if no actions
 */
const ActionsPopover = ({ actions, entityId, onAction, isOpen, setIsOpen }) => {
  const popoverRef = useRef(null);

  // Close on click outside
  useEffect(() => {
    if (!isOpen) return;
    // eslint-disable-next-line jsdoc/require-jsdoc
    const handleClickOutside = (event) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [isOpen, setIsOpen]);

  if (!actions || actions.length === 0) return null;

  return (
    <div className={styles.popoverWrapper} ref={popoverRef}>
      <button
        className={styles.actionsButton}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Menu actions"
      >
        <EllipsisVertical />
      </button>
      {isOpen && (
        <div className={styles.popover}>
          {actions.map((action) => {
            const iconConfig = ACTION_ICONS[action];
            const IconComponent = iconConfig?.icon;

            return (
              <button
                key={action}
                onClick={() => {
                  onAction(action, entityId);
                  setIsOpen(false);
                }}
              >
                {IconComponent && <IconComponent size={iconConfig.size} color={iconConfig.color} />}

                <span>{action}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ActionsPopover;
