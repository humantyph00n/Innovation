// React imports
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Custom hooks
import { useModal } from './useModal';

// Authentication context
import { useAuth } from '../Context/AuthContext';

export function useRegister() {
  const navigate = useNavigate();
  const { showSuccess, showError } = useModal();

  const { register, isAuthenticated } = useAuth();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/lobby', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e, formRef) => {
    e.preventDefault();
    if (!formRef.current) return;

    const formData = {
      username: formRef.current.username.value,
      email: formRef.current.email.value,
      password: formRef.current.password.value,
      confirmPassword: formRef.current.confirmPassword.value
    };
    
    // Validate password confirmation
    if (formData.password !== formData.confirmPassword) {
      showError('Registration failed', 'Passwords do not match', { autoClose: 2500 });
      return { success: false, message: 'Passwords do not match' };
    }

    try {
      const result = await register(formData);

      if (result.success) {
        showSuccess('Success', 'Registration successful! Redirecting...', { autoClose: 1500 });
        setTimeout(() => {
          navigate('/lobby', { replace: true });
        }, 500);
      } else {
        showError('Registration Error', result.message || 'Registration failed', { autoClose: 2500 });
      }

      return result;
    } catch (error) {
      showError('Error', 'An error occurred during registration. Please try again.', { autoClose: 2500 });
      console.error('Registration error:', error);
      return { success: false, message: 'An unexpected error occurred' };
    }
  };

  return {
    handleSubmit
  };
}