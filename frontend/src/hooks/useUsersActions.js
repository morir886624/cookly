import { useState } from 'react';
import { banUser, restoreAccount, unbanUser, updateUserRole } from '../services/api';

/**
  * Hook for handling user management actions
  * @param {string} context - Context (e.g., 'users')
  * @param {Function} onRoleUpdate - Callback(userId, newRole) after API success
  * 
  *  @param {Function} onBanUpdate - Callback after ban/unban action
  * @param {Function} onDeletionUpdate - Callback after account deletion action
  *
  * @returns {object} { handleUsersActions, banModal, openBanModal, closeBanModal,
  handleBanSubmit }
   */
const useUsersActions = (context, onRoleUpdate, onBanUpdate, onDeletionUpdate) => {
  // Modal state (in UserManagement.jsx)
  const [banModal, setBanModal] = useState({ type: null, user: null });

  const openBanModal = (type, user) => {
    setBanModal({ type, user });
  };

  const closeBanModal = () => {
    setBanModal({ type: null, user: null });
  };

  const handleBanSubmit = async (userId, reason, until) => {
    await banUser(userId, reason, until);
    if (onBanUpdate) {
      onBanUpdate(userId, true, { banUntil: until, banReason: reason });
    }
    closeBanModal();
  };

  /**
   * Handle user action and call API
   * @param {string} actionLabel - Action name from UI
   * @param {number} userId - User ID to act on
   * @param {object} user - Full user object (for modal)
   */
  const handleUsersActions = (actionLabel, userId, user) => {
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
          openBanModal('suspend', user);
          break;
        case 'Bannir définitivement':
          openBanModal('ban', user);
          break;
        case 'Rétablir':
          unbanUser(userId);
          if (onBanUpdate) {
            onBanUpdate(userId, false);
          }
          break;
        case 'Annuler la suppression du compte':
          restoreAccount(userId);
          if (onDeletionUpdate) onDeletionUpdate(userId);
          break;
        default:
          console.warn(`Action ${actionLabel} not implemented`);
          break;
      }
    }
  };
  return {
    handleUsersActions,
    banModal,
    closeBanModal,
    handleBanSubmit,
  };
};

export default useUsersActions;
