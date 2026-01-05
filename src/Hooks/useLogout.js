// src/hooks/useLogout.js
import { useState } from 'react';

export function useLogout( onLogout ) {
  const [message, setMessage] = useState({ text: '', type: '' });

  const handleLogout = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch('http://localhost:30128/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        setMessage({ text: 'Logging out...', type: 'success' });
        if ( onLogout ) onLogout();
        return true;
      } else {
        setMessage({ text: 'Logout failed', type: 'error' });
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
    message,
    handleLogout
  };
}