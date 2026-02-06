import useAdminUsers from '@/hooks/useAdminUsers';
import styles from './UserManagement.module.css';
import UserCard from '@/components/molecules/user-card/UserCard';
import useUsersActions from '@/hooks/useUsersActions';
import { BANNED_USER_ACTIONS, USER_ACTIONS_BY_ROLE } from '@/utils/actionsConfig';
import { useEffect, useRef } from 'react';
import FormBanUser from '@/components/molecules/form-ban-user/FormBanUser';
const UserManagement = () => {
  const { loading, error, users, updateRole, updateBanStatus } = useAdminUsers();
  const { handleUsersActions, banModal, closeBanModal, handleBanSubmit } = useUsersActions(
    'users',
    updateRole,
    updateBanStatus
  );

  const banModalRef = useRef(null);
  useEffect(() => {
    if (banModal.type && banModalRef.current && !banModalRef.current.open) {
      banModalRef.current.showModal();
    }
  }, [banModal.type]);

  if (loading) return <div>Chargement...</div>;

  if (error) console.error('Erreur:' + error);
  return (
    <div className={styles.userManagement}>
      <h1>Gestion des utilisateurs</h1>
      <div className={styles.userList}>
        {users.map((user) => (
          <UserCard
            key={user.id}
            user={user}
            actions={user.isBanned ? BANNED_USER_ACTIONS : USER_ACTIONS_BY_ROLE[user.role] || []}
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
