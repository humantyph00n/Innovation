// src/hooks/useRegister.js
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function useRegister() {
  const formRef = useRef();
  const [message, setMessage] = useState({ text: '', type: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = {
      username: formRef.current.username.value,
      password: formRef.current.password.value
    };
    try {
      const response = await fetch('http://localhost:30128/api/auth/register', {
        method: 'POST',
        credentials: 'include', // Include credentials (cookies)
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ text: 'Login successful! Redirecting...', type: 'success' });
        if ( onLogin ) onLogin();
        setTimeout(() => navigate('/'), 1500);
        return true;
      } else {
        setMessage({ text: data.error || 'Login failed', type: 'error' });
        return false;
      }
    } catch (error) {
      setMessage({ text: 'Network error. Please try again.', type: 'error' });
      console.error('Login error:', error);
      return false;
    }
  };

  // Auto-clear message after 5 seconds
  if (message.text) {
    setTimeout(() => { setMessage({ text: '', type: '' }); }, 5000);
  }

  return {
    formRef,
    message,
    handleSubmit
  };
}