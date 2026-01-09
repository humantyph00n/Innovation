// src/hooks/useLogin.js
import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../Context/AuthContext';
import { useModal } from './useModal';

export function useLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showMessage, showError, closeModal } = useModal();

  const { login, isAuthenticated, isLoading } = useAuth();
  const from = location.state?.from?.pathname || '/lobby';

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const handleSubmit = async (e, formRef) => {
    e.preventDefault();
    
    const formData = {
      username: formRef.current.username.value,
      password: formRef.current.password.value
    };

    try {
      const result = await login(formData);
      
      if (result.success) {
        showMessage('Success', 'Login successful! Redirecting...', { type: 'success', autoClose: 5000 });
        setTimeout(() => {
          navigate(result.destination, { replace: true });
        }, 500);
      } else {
        showError('Login Failed', result.error || 'Invalid username or password', { type: 'error', autoClose: 5000 });
      }

      return result;
    } catch (error) {
      showMessage('Error', 'An error occurred during login. Please try again.', { type: 'error', autoClose: 5000 });
      console.error('Login error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  return {
    handleSubmit,
    isAuthenticated,
    isLoading
  };
}