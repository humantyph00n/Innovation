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
        // TODO display error message
      }
    } catch (err) {
      // TODO display error message
    }
  };

  return {
    fetchGameData,
    gameData,
    gameID
  };
}