// src/hooks/useGame.js
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

export function useGame() {
  const { gameID } = useParams();
  const [gameData, setGameData] = useState(null);

  const fetchGameData = async (gameID) => {
    try {
      const response = await fetch(`http://localhost:30128/api/games/${gameID}`, {
        credentials: 'include'
      });
      const data = await response.json();
      
      if (data.success) {
        setGameData(data.game);
      } else {
        showError('Error', data.message || 'Failed to retrieve game', { autoClose: 2500 });
        return { success: false, message: data.message || 'Failed to retrieve game'};
      }
    } catch (error) {
      showError('Error', 'Network error. Please try again.', { autoClose: 2500 });
      console.error('Game connection error:', error);
      return { success: false, message: 'Network error' };
    }
  };

  return {
    fetchGameData,
    gameData,
    gameID
  };
}