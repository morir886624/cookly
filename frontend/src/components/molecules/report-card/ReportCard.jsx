import { Flag, Triangle } from 'lucide-react';
import styles from './ReportCard.module.css';
import ActionsPopover from '../actions-popover/ActionsPopover';

/**
 * Report card — shows a reported recipe or comment with grouped report count
 * Expandable to show motifs breakdown
 * Follows same <details> pattern as UserCard
 *
 * @param {object} props
 * @param {object} props.group - Grouped report data from useModeration
 * @param {string[]} props.actions - Action labels for ActionsPopover
 * @param {function} props.onAction - Callback: onAction(actionLabel, group)
 *
 * @returns {JSX.element}
 */
const ReportCard = ({ group, actions, onAction }) => {
  const { targetId, title, reportCount, motifs, author } = group;
  return (
    <div className={styles.reportCard}>
      <details>
        <summary>
          <div className={styles.info}>
            <h3>{title || 'Contenu supprimé'}</h3>
            {author && <p className={styles.author}>par {author}</p>}

            <div className={styles.reportCount}>
              <Flag size={16} />
              <span>
                {reportCount} {reportCount > 1 ? 'signalements' : 'signalement'}
              </span>
            </div>
          </div>
          <div className={styles.actions}>
            <ActionsPopover
              actions={actions}
              entityId={targetId}
              onAction={(actionLabel) => onAction(actionLabel, group)}
            />
            <div className={styles.triangle}>
              <Triangle />
            </div>
          </div>
        </summary>
        <div className={styles.details}>
          <p>Motifs rapportés :</p>
          <ul>
            {motifs.map((m) => (
              <li key={m.reason}>
                {m.reason} ({m.count})
              </li>
            ))}
          </ul>
        </div>
      </details>
    </div>
  );
};

export default ReportCard;
