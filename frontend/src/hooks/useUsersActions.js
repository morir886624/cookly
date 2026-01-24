import { updateUserRole } from '../services/api';

/**
 * Hook for handling user management actions
 * @param {string} context - Context (e.g., 'users')
 * @param {Function} onRoleUpdate - Callback(userId, newRole) after API success
 * @returns {object} { handleUsersActions }
 */
const useUsersActions = (context, onRoleUpdate) => {
  /**
   * Handle user action and call API
   * @param {string} actionLabel - Action name from UI
   * @param {number} userId - User ID to act on
   */
  const handleUsersActions = (actionLabel, userId) => {
    if (context === 'users') {
      switch (actionLabel) {
        case 'Promouvoir admin':
          console.warn('Cannot modify admin status thourgh web interface');
          // updateUserRole(userId, 'admin');
          // if (onRoleUpdate) onRoleUpdate(userId, 'admin');
          break;
        case 'Promouvoir modérateur':
          updateUserRole(userId, 'moderator');
          if (onRoleUpdate) onRoleUpdate(userId, 'moderator');
          break;
        case 'Rétrograder membre':
          updateUserRole(userId, 'user');
          if (onRoleUpdate) onRoleUpdate(userId, 'user');
          break;
        case 'Suspendre':
          console.log('Suspendre' + userId);

          break;
        case 'Bannir définitivement':
          console.log('Bannir' + userId);

          break;
        default:
          console.warn(`Action ${actionLabel} not implemented`);
          break;
      }
    }
  };
  return {
    handleUsersActions,
  };
};

export default useUsersActions;
