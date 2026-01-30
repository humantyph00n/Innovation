// src/hooks/useCreateTableModal.js
import { useModal } from './useModal';

export function useCreateTableModal() {
  const { showForm, showError, closeModal } = useModal();

  const openCreateTableModal = () => {
    showForm(
      'Create New Table',
      [
        {
          name: 'tableName',
          type: 'text',
          label: 'Table Name',
          placeholder: 'Enter table name',
          required: true,
          minLength: 6
        }
      ],
      async (formData) => {
        // Use the existing handleSubmit from useCreateTable hook
        const result = await handleSubmit(formData);
        return result;
      },
      {
        buttons: [
          { text: 'Create Table', action: 'submit', variant: 'primary' }
        ]
      }
    );
  };

  const handleSubmit = async (formData) => {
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
        closeModal();
        console.log('Table creation successful');
        // setMessage({ text: 'Table creation successful! Redirecting...', type: 'success' });
        return { success: true, data };
      } else {
        showError('Error', data.message || 'Failed to create table', { autoClose: 2500 });
        return { success: false, message: data.message || 'Failed to create table'};
      }
    } catch (error) {
      showError('Error', 'Network error. Please try again.', { autoClose: 2500 });
      console.error('Table creation error:', error);
      return { success: false, message: 'Network error' };
    }
  };

  return {
    openCreateTableModal
  };
}