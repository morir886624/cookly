import useAdminUsers from '@/hooks/useAdminUsers';
import styles from './UserManagement.module.css';
import UserCard from '@/components/molecules/user-card/UserCard';
import useUsersActions from '@/hooks/useUsersActions';
import {
  BANNED_USER_ACTIONS,
  MARKED_FOR_DELETION_ACTIONS,
  USER_ACTIONS_BY_ROLE,
} from '@/utils/actionsConfig';
import { useEffect, useRef } from 'react';
import FormBanUser from '@/components/molecules/form-ban-user/FormBanUser';
const UserManagement = () => {
  const { loading, error, users, updateRole, updateBanStatus, updateDeletionStatus } =
    useAdminUsers();
  const { handleUsersActions, banModal, closeBanModal, handleBanSubmit } = useUsersActions(
    'users',
    updateRole,
    updateBanStatus,
    updateDeletionStatus
  );

  const banModalRef = useRef(null);
  useEffect(() => {
    if (banModal.type && banModalRef.current && !banModalRef.current.open) {
      banModalRef.current.showModal();
    }
  }, [banModal.type]);
  if (loading) return <div>Chargement...</div>;

  if (error) return <div>Erreur...</div>;

  return (
    <div className={styles.userManagement}>
      <title>Gestion des utilisateurs | Cookly</title>
      <meta name="description" content="Administration des comptes utilisateurs : rôles, bans et suppressions." />
      <h1>Gestion des utilisateurs</h1>
      <div className={styles.userList}>
        {users.map((user) => (
          <UserCard
            key={user.userId}
            user={user}
            actions={
              user.isBanned
                ? BANNED_USER_ACTIONS
                : user.anonymized && user.pseudonyme?.startsWith('[supprimé')
                  ? []
                  : user.anonymized
                    ? [
                        ...(USER_ACTIONS_BY_ROLE[user.roles?.label] || []),
                        ...MARKED_FOR_DELETION_ACTIONS,
                      ]
                    : USER_ACTIONS_BY_ROLE[user.roles?.label] || []
            }
            onAction={(actionLabel, userId) => handleUsersActions(actionLabel, userId, user)}
          />
        ))}
      </div>

      {banModal.type && (
        <FormBanUser
          ref={banModalRef}
          type={banModal.type}
          user={banModal.user}
          onSubmit={handleBanSubmit}
          onClose={closeBanModal}
        />
      )}
    </div>
  );
};

export default UserManagement;
