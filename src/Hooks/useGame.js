// src/hooks/useGame.js
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export function useGame() {
  const navigate = useNavigate();
  const { gameID } = useParams();
  const [gameData, setGameData] = useState(null);

  const redirectToGame = (gameID) => {
    navigate(`/game/${gameID}`); // Frontend route, not API endpoint
  };

  const fetchGameData = async (gameID) => {
    try {
      const response = await fetch(`/api/games/${gameID}`, {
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
    redirectToGame,
    fetchGameData,
    gameData,
    gameID
  };
}