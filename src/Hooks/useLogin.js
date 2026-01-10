// src/hooks/useLogin.js
import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../Context/AuthContext';
import { useModal } from './useModal';

export function useLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showSuccess, showError, closeModal } = useModal();

  const { login, isAuthenticated } = useAuth();
  const from = location.state?.from?.pathname || '/lobby';

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const handleSubmit = async (e, formRef) => {
    e.preventDefault();
    if (!formRef.current) return;
    
    const formData = {
      username: formRef.current.username.value,
      password: formRef.current.password.value
    };

    try {
      const result = await login(formData);
      
      if (result.success) {
        showSuccess('Success', 'Login successful! Redirecting...', { autoClose: 1500 });
        setTimeout(() => {
          navigate(result.destination, { replace: true });
        }, 500);
      } else {
        showError('Login Failed', result.error || 'Invalid username or password', { autoClose: 2500 });
      }

      return result;
    } catch (error) {
      showError('Error', 'An error occurred during login. Please try again.', { autoClose: 2500 });
      console.error('Login error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  return {
    handleSubmit,
    isAuthenticated
  };
}