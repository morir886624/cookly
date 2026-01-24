import useAdminUsers from '@/hooks/useAdminUsers';
import styles from './UserManagement.module.css';
import UserCard from '@/components/molecules/user-card/UserCard';
import useUsersActions from '@/hooks/useUsersActions';
import { USER_ACTIONS_BY_ROLE } from '@/utils/actionsConfig';
const UserManagement = () => {
  const { loading, error, users, updateRole } = useAdminUsers();
  const { handleUsersActions } = useUsersActions('users', updateRole);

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
            actions={USER_ACTIONS_BY_ROLE[user.role] || []}
            onAction={handleUsersActions}
          />
        ))}
      </div>
    </div>
  );
};

export default UserManagement;
