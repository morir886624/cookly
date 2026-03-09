import { useCallback, useEffect, useState } from 'react';
import { fetchAllUsers } from '../services/api';
import { toast } from 'react-toastify';
import { roleTranslate } from '@/utils/translation';

/**
 * Hook to manage admin user list and role updates
 * @returns {object} { users, loading, error, updateRole }
 */
const useAdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAllUsers();
      setUsers(data.users);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  /**
   * Update user role in local state
   * @param {number} userId - User ID to update
   * @param {string} role - New role value
   */
  const updateRole = async (userId, role) => {
    try {
      const user = users.find((u) => u.userId === userId);
      const translatedRole = roleTranslate(role);
      toast.success(`${user?.pseudonyme} passé(e) en ${translatedRole}`);
      setUsers((prev) =>
        prev.map((u) => (u.userId === userId ? { ...u, roles: { ...u.roles, label: role } } : u))
      );
    } catch (err) {
      setError(err.message);
    }
  };
  /**
   * Update user ban status in local state (optimistic update)
   * @param {number} userId - User ID
   * @param {boolean} isBanned - New ban status
   * @param {object} banInfo - { banUntil, banReason } or null
   */
  const updateBanStatus = (userId, isBanned, banInfo = null) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.userId === userId
          ? {
              ...u,
              isBanned,
              bannedAt: isBanned ? new Date().toISOString() : null,
              banUntil: banInfo?.banUntil || null,
              banReason: banInfo?.banReason || null,
            }
          : u
      )
    );
  };

  const updateDeletionStatus = (userId) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.userId === userId ? { ...u, anonymized: false, markedForDeletionAt: null } : u
      )
    );
  };

  return {
    users,
    loading,
    error,
    updateRole,
    updateBanStatus,
    updateDeletionStatus,
    refetch: loadUsers,
  };
};

export default useAdminUsers;
