import { useNavigate } from 'react-router-dom';
import { useLoginStore } from '../stores/loginStore';
import { useEffect } from 'react';

const ProtectedRoute = ({ children, requiredRole }) => {
  const navigate = useNavigate();
  const { isAuthenticated, user, hasHydrated } = useLoginStore();

  useEffect(() => {
    // Only check auth after hydration completes
    if (!hasHydrated) return;

    if (!isAuthenticated) {
      navigate('/');
      return;
    }

    if (requiredRole) {
      // Admin can access everything
      if (user?.roleId === 1) return;

      // Check if user has the required role
      if (user?.roleId !== requiredRole) {
        navigate('/');
      }
    }
  }, [hasHydrated, isAuthenticated, user, requiredRole, navigate]);

  // Don't render anything until hydrated (prevents flash)
  if (!hasHydrated) return null;

  if (!isAuthenticated) return null;

  if (requiredRole && user?.roleId !== 1 && user?.roleId !== requiredRole) {
    return null;
  }

  return children;
};

export default ProtectedRoute;
