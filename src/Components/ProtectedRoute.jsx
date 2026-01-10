import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../Context/AuthContext';

const ProtectedRoute = ({ children, requiredRole, redirectTo = '/' }) => {
  const { isAuthenticated, user, setReturnUrl } = useAuth();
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