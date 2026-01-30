// src/hooks/useOpenTableModal.js
import { useModal } from './useModal';

export function useOpenTableModal() {
  const { showForm, showError, closeModal } = useModal();

  const openTableModal = (tableID) => {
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
          { text: 'Join Table', action: 'submit', variant: 'primary' }
        ]
      }
    );
  };

  const handleSubmit = async (tableID) => {
    try {
      const response = await fetch(`http://localhost:30128/api/tables/${tableID}/join`, {
        method: 'POST',
        credentials: 'include', // Include credentials (cookies)
      });

      const data = await response.json();

      if (response.ok) {
        closeModal();
        console.log(`Join table ${data.tableName} successful`);
        // setMessage({ text: 'Table creation successful! Redirecting...', type: 'success' });
        return { success: true, data };
      } else {
        showError('Error', data.message || 'Failed to join table', { autoClose: 2500 });
        return { success: false, message: data.message || 'Failed to join table' };
      }
    } catch (error) {
      showError('Error', 'Network error. Please try again.', { autoClose: 2500 });
      console.error('Table joining error:', error);
      return { success: false, message: 'Network error' };
    }
  };

  return {
    openTableModal
  };
}