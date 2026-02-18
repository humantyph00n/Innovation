// src/hooks/useJoinedTableModal.js
import { useModal } from './useModal';

export function useJoinedTableModal() {
  const { showForm, showError, closeModal } = useModal();

  const joinedTableModal = (tableID) => {
    showForm(
      'Table',
      [
      ],
      async (formData, buttonAction) => {
        // Handle different button actions
        if (buttonAction === 'start') {
          return await handleStartGame(tableID);
        }
        if (buttonAction === 'leave') {
          return await handleLeave(tableID);
        }
      },
      {
        buttons: [
          { text: 'Start Game', action: 'start', variant: 'primary' },
          { text: 'Leave Table', action: 'leave', variant: 'primary' }
        ]
      }
    );
  };

  const handleStartGame = async (tableID) => {
    try {
      const response = await fetch(`http://localhost:30128/api/games/${tableID}/start`, {
        method: 'POST',
        credentials: 'include', // Include credentials (cookies)
      });

      const data = await response.json();

      if (response.ok) {
        closeModal();
        console.log(`Game ${data.tableName} successfully started`);
        return { success: true, data };
      } else {
        showError('Error', data.message || 'Failed to start game', { autoClose: 2500 });
        return { success: false, message: data.message || 'Failed to start game' };
      }
    } catch (error) {
      showError('Error', 'Network error. Please try again.', { autoClose: 2500 });
      console.error('Game starting error:', error);
      return { success: false, message: 'Network error' };
    }
  };

  const handleLeave = async (tableID) => {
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
    joinedTableModal,
    openJoinedTableModal: joinedTableModal  // Add alias for compatibility
  };
}