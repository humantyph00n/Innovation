// src/Pages/Game.jsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Custom hooks
import { useGame } from '../Hooks/useGame';

function GameSession() {
  const { gameID, gameData, fetchGameData } = useGame();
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
        <p>Deciding User: {gameData.decidingPlayerName}</p>
        <p>Users: {gameData.players.length}</p>
      </div>

      <div className="game-content">
        <div className="players">
          {gameData.players.map((player, index) => (
            <div key={index} className="player">
              {player.username}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default GameSession;