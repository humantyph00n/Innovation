import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../Services/AuthManager';

const ProtectedRoute = ({ children, requiredRole, redirectTo = '/' }) => {
  const { isAuthenticated, isLoading, user, setReturnUrl } = useAuth();
  const location = useLocation();
  
  useEffect(() => {
    if (!isAuthenticated && !isLoading) {
      // Save current location for redirect after login
      const fullPath = location.pathname + location.search + location.hash;
      setReturnUrl(fullPath);
    }
  }, [isAuthenticated, isLoading, location, setReturnUrl]);
  
  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '1.2rem'
      }}>
        Loading...
      </div>
    );
  }
  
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