// src/hooks/useJoinedTableModal.js
import { useModal } from './useModal';

export function useJoinedTableModal() {
  const { showForm, showError, closeModal } = useModal();

  const joinedTableModal = (tableID) => {
    showForm(
      'Table',
      [
      ],
      async (formData) => {
        // Use the existing handleSubmit from useCreateTable hook
        const result = await handleSubmit(tableID);
        return result;
      },
      {
        buttons: [
          { text: 'Leave Table', action: 'submit', variant: 'primary' }
        ]
      }
    );
  };

  const handleSubmit = async (tableID) => {
    try {
      const response = await fetch(`http://localhost:30128/api/tables/${tableID}/leave`, {
        method: 'POST',
        credentials: 'include', // Include credentials (cookies)
      });

      const data = await response.json();

      if (response.ok) {
        closeModal();
        console.log(`Table ${data.tableName} successful left`);
        // setMessage({ text: 'Table creation successful! Redirecting...', type: 'success' });
        return { success: true, data };
      } else {
        showError('Error', data.message || 'Failed to leave table', { autoClose: 2500 });
        return { success: false, message: data.message || 'Failed to leave table' };
      }
    } catch (error) {
      showError('Error', 'Network error. Please try again.', { autoClose: 2500 });
      console.error('Table leaving error:', error);
      return { success: false, message: 'Network error' };
    }
  };

  return {
    joinedTableModal
  };
}