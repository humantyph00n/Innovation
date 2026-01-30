// React imports
import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthContext');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  // const [isLoading, setIsLoading] = useState(true);
  const [returnUrl, setReturnUrl] = useState(null);
  const navigate = useNavigate();

  // Check authentication status on mount and after refresh
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      // setIsLoading(true);
      const response = await fetch('http://localhost:30128/api/auth/check', {
        credentials: 'include'
      });

      const data = await response.json();

      if (data.authenticated) {
        setIsAuthenticated(true);
        setUser({ username: data.username, id: data.userID });

        // Check for saved return URL
        const savedReturnUrl = localStorage.getItem('authReturnUrl');
        if (savedReturnUrl) {
          localStorage.removeItem('authReturnUrl');
          navigate(savedReturnUrl);
        }
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      // setIsLoading(false);
    }
  };

  const login = async (credentials) => {
    try {
      const response = await fetch('http://localhost:30128/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setIsAuthenticated(true);
        setUser({ username: data.username, id: data.userID });
        
        // Handle return URL
        const destination = returnUrl || localStorage.getItem('authReturnUrl') || '/lobby';
        localStorage.removeItem('authReturnUrl');
        setReturnUrl(null);
        
        return { success: true, destination, user: data };
      }
      
      return { success: false, message: data.message || 'Login failed' };
    } catch (error) {
      return { success: false, message: 'Network error' };
    }
  };

  const register = async (userData) => {
    try {
      const response = await fetch('http://localhost:30128/api/auth/register', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setIsAuthenticated(true);
        setUser({ username: data.username, id: data.userID });
        
        return { success: true, user: data };
      }
      
      return { success: false, message: data.message || 'Registration failed' };
    } catch (error) {
      return { success: false, message: 'Network error' };
    }
  };

  const logout = async () => {
    try {
      await fetch('http://localhost:30128/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsAuthenticated(false);
      setUser(null);
      navigate('/');
    }
  };

  const saveReturnUrl = (url) => {
    setReturnUrl(url);
    localStorage.setItem('authReturnUrl', url);
  };

  const value = {
    user,
    isAuthenticated,
    // isLoading,
    returnUrl,
    login,
    register,
    logout,
    checkAuthStatus,
    setReturnUrl: saveReturnUrl
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};