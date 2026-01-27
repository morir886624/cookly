import { useEffect, useState } from 'react';
import { fetchAllUsers, updateUserRole } from '../services/api';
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
  useEffect(() => {
    const loadUsers = async () => {
      setLoading(true);
      try {
        const data = await fetchAllUsers();
        console.log(data);

        setUsers(data.users);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadUsers();
  }, []);

  /**
   * Update user role in local state
   * @param {number} userId - User ID to update
   * @param {string} role - New role value
   */
  const updateRole = async (userId, role) => {
    try {
      const user = users.find((u) => u.id === userId);
      const translatedRole = roleTranslate(role);
      toast.success(`${user.name} passé(e) en ${translatedRole}`);
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
    } catch (err) {
      setError(err.message);
    }
  };
  return {
    users,
    loading,
    error,
    updateRole,
  };
};

export default useAdminUsers;
