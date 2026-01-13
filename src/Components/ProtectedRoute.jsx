// React imports
import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

// Context imports
import { useAuth } from '../Context/AuthContext';

const ProtectedRoute = ({ children, requiredRole, redirectTo = '/' }) => {
  const { user, isAuthenticated, setReturnUrl } = useAuth();
  const location = useLocation();
  
  useEffect(() => {
    if (!isAuthenticated) {
      // Save current location for redirect after login
      const fullPath = location.pathname + location.search + location.hash;
      setReturnUrl(fullPath);
    }
  }, [isAuthenticated, location, setReturnUrl]);
  
  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }
  
  // Check role-based access if required
  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/unauthorized" replace />;
  }
  
  // Render protected content
  return children;
};

export default ProtectedRoute;