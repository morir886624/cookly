import { Triangle } from 'lucide-react';
import ActionsPopover from '../actions-popover/ActionsPopover';
import { roleTranslate } from '@/utils/translation';
import styles from './UserCard.module.css';

/**
 *
 */
const UserCard = ({ user, actions, onAction }) => {
  const {
    name,
    email,
    avatar,
    role,
    recipesCreated,
    reviewsWritten,
    createdAt,
    id,
    isBanned,
    banUntil,
    banReason,
  } = user;
  // Format ban end date
  // eslint-disable-next-line jsdoc/require-jsdoc
  const formatBanDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    // Check if it's a "permanent" ban (year 2099)
    if (date.getFullYear() >= 2099) return 'définitivement';
    return `jusqu'au ${date.toLocaleDateString('fr-FR')}`;
  };
  return (
    <div className={styles.userCard}>
      <details>
        <summary>
          <div className={styles.photo}>
            <img
              src={avatar || 'https://upload.wikimedia.org/wikipedia/commons/9/9e/Male_Avatar.jpg'}
              alt={`Photo de ${name}`}
            />
          </div>
          <div className={styles.user}>
            <h3>{name}</h3>
            <p>{email}</p>
            {/* Ban info badge */}
            {isBanned && (
              <p className={styles.banBadge}>
                Banni {formatBanDate(banUntil)} — {banReason}
              </p>
            )}
          </div>
          <div className={styles.actions}>
            <ActionsPopover actions={actions} onAction={onAction} entityId={id} />
            <div className={styles.triangle}>
              <Triangle />
            </div>
          </div>
        </summary>
        <div className={styles.details}>
          <ul>
            <li>Rôle : {roleTranslate(role)}</li>
            <li>Recettes crées : {recipesCreated}</li>
            <li>Commentaires écrits : {reviewsWritten}</li>
            <li>Inscrit de puis le : {createdAt}</li>
          </ul>
        </div>
      </details>
    </div>
  );
};

export default UserCard;
