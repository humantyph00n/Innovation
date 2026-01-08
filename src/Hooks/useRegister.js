// src/hooks/useRegister.js
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../Components/AuthManager';

export function useRegister() {
  const [message, setMessage] = useState({ text: '', type: '' });
  const navigate = useNavigate();

  const { register, isAuthenticated, isLoading } = useAuth();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      navigate('/lobby', { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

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
      setMessage({ text: 'Passwords do not match', type: 'error' });
      return { success: false, error: 'Passwords do not match' };
    }
    
    setMessage({ text: 'Creating account...', type: 'info' });
    
    const result = await register(formData);
    
    if (result.success) {
      setMessage({ text: 'Registration successful! Redirecting...', type: 'success' });
      setTimeout(() => {
        navigate('/lobby', { replace: true });
      }, 500);
    } else {
      setMessage({ text: result.error || 'Registration failed', type: 'error' });
    }

    return result;
  };

  // Auto-clear message after 5 seconds
  useEffect(() => {
    if (message.text && message.type !== 'info') {
      const timer = setTimeout(() => {
        setMessage({ text: '', type: '' });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return {
    message,
    handleSubmit,
    isAuthenticated,
    isLoading
  };
}