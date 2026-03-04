// src/Pages/Game.jsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Custom hooks
import { useGameData } from '../Hooks/useGameData';

function GameSession() {
  const { gameID, gameData, fetchGameData } = useGameData();
  const navigate = useNavigate();

  useEffect(() => {
    if (gameID) {
      fetchGameData(gameID);
    }
  }, [gameID]);

  if (!gameData) return (
    <>
      <div className="game-page">
        <header>
          <button onClick={() => navigate('/lobby')}>← Back to Lobby</button>
          <h1>Object not found</h1>
        </header>
      </div>
    </>
  );

  return (
    <div className="game-page">
      <header>
        <button onClick={() => navigate('/lobby')}>← Back to Lobby</button>
        <h1>ObjectID: {gameID}</h1>
      </header>
      
      <div className="game-info">
        <p>Current Turn: {gameData.turn}</p>
        <p>Users: {gameData.playerNames.length}</p>
      </div>

      <div className="game-content">
        <h1>Players:</h1>
        <div className="players">
          {gameData.playerNames.map((player, index) => (
            <div key={index} className="player">
              {player}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default GameSession;