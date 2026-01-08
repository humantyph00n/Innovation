// src/hooks/useLogin.js
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../Components/AuthManager';

export function useLogin() {
  const [message, setMessage] = useState({ text: '', type: '' });
  const navigate = useNavigate();
  const location = useLocation();

  const { login, isAuthenticated, isLoading } = useAuth();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      const from = location.state?.from?.pathname || '/lobby';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, location]);

  const handleSubmit = async (e, formRef) => {
    e.preventDefault();
    if (!formRef.current) return;

    const formData = {
      username: formRef.current.username.value,
      password: formRef.current.password.value
    };
    
    const result = await login(formData);
    
    if (result.success) {
      setMessage({ text: 'Login successful! Redirecting...', type: 'success' });
      setTimeout(() => {
        navigate(result.destination, { replace: true });
      }, 500);
    } else {
      setMessage({ text: result.error || 'Login failed', type: 'error' });
    }

    return result;
  };

  // Auto-clear message after 5 seconds
  if (message.text) {
    setTimeout(() => { setMessage({ text: '', type: '' }); }, 5000);
  }

  return {
    message,
    handleSubmit,
    isAuthenticated,
    isLoading
  };
}