// src/hooks/useCreateTable.js
import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export function useCreateTable() {
  const formRef = useRef();
  // const [message, setMessage] = useState({ text: '', type: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = {
      tableName: formRef.current.tableName.value
    };
    try {
      const response = await fetch('http://localhost:30128/api/tables', {
        method: 'POST',
        credentials: 'include', // Include credentials (cookies)
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        console.log('Table creation successful');
        // setMessage({ text: 'Table creation successful! Redirecting...', type: 'success' });
        //setTimeout(() => navigate('/lobby'), 1500);
        return true;
      } else {
        // setMessage({ text: data.error || 'Table creation failed', type: 'error' });
        return false;
      }
    } catch (error) {
      // setMessage({ text: 'Network error. Please try again.', type: 'error' });
      console.error('Table creation error:', error);
      return false;
    }
  };

  // Auto-clear message after 5 seconds
  // if (message.text) {
  //   setTimeout(() => { setMessage({ text: '', type: '' }); }, 5000);
  // }

  return {
    formRef,
    // message,
    handleSubmit
  };
}