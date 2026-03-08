import { Triangle } from 'lucide-react';
import ActionsPopover from '../actions-popover/ActionsPopover';
import { roleTranslate } from '@/utils/translation';
import styles from './UserCard.module.css';
import { DateTime } from 'luxon';
import { cloudinaryUrl } from '@/utils/cloudinaryUrl';

/**
   * UserCard component — expandable card showing user info and admin actions
   *
   * @param {object} props
   * @param {object} props.user - User data object
   * @param {string[]} props.actions - Array of action labels
   * @param {function} props.onAction - Callback when action clicked: onAction(actionLabel,
  userId)
   * @returns {JSX.Element}
   */
const UserCard = ({ user, actions, onAction }) => {
  const {
    pseudonyme,
    email,
    avatarUrl,
    roles,
    recipesCreated,
    reviewsWritten,
    createdAt,
    id,
    isBanned,
    banUntil,
    banReason,
    markedForDeletionAt,
    anonymized,
  } = user;

  console.log(user);

  // Format ban end date
  const formatBanDate = (dateStr) => {
    if (!dateStr) return '';
    const dt = DateTime.fromISO(dateStr);
    // Check if it's a "permanent" ban (year 2099)
    if (dt.year >= 2099) return 'définitivement';
    return `jusqu'au ${dt.toLocaleString(DateTime.DATE_FULL)}`;
  };
  const creationDate = DateTime.fromISO(createdAt).toLocaleString(DateTime.DATE_FULL);

  return (
    <div className={styles.userCard}>
      <details>
        <summary>
          <div className={styles.photo}>
            <img
              src={
                cloudinaryUrl(avatarUrl, { width: 80, height: 80 }) ||
                'https://upload.wikimedia.org/wikipedia/commons/9/9e/Male_Avatar.jpg'
              }
              alt={`Photo de ${pseudonyme}`}
            />
          </div>
          <div className={styles.user}>
            <h3>{pseudonyme}</h3>
            <p>{email}</p>
            {/* Ban info badge */}
            {isBanned && (
              <p className={styles.banBadge}>
                Banni(e) {formatBanDate(banUntil)} — Raison : {banReason}
              </p>
            )}
            {anonymized &&
              markedForDeletionAt &&
              (pseudonyme?.startsWith('[supprimé') ? (
                <p className={styles.banBadge}>Compte supprimé</p>
              ) : (
                <p className={styles.banBadge}>
                  Compte marqué pour suppression le{' '}
                  {DateTime.fromISO(markedForDeletionAt)
                    .plus({ days: 30 })
                    .toLocaleString(DateTime.DATETIME_MED)}
                </p>
              ))}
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
            <li>Rôle : {roleTranslate(roles.label)}</li>
            <li>Recettes crées : {recipesCreated}</li>
            <li>Commentaires écrits : {reviewsWritten}</li>
            <li>Inscrit depuis le : {creationDate}</li>
          </ul>
        </div>
      </details>
    </div>
  );
};

export default UserCard;
