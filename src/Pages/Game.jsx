// src/Pages/Game.jsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Custom hooks
import { useGame } from '../Hooks/useGame';

function Game() {
  const { gameID, gameData, fetchGameData } = useGame();
  const navigate = useNavigate();

  useEffect(() => {
    if (gameID) {
      fetchGameData(gameID);
    }
  }, [gameID]);

  if (!gameData) return <div>Game not found</div>;

  return (
    <div className="game-page">
      <header>
        <button onClick={() => navigate('/lobby')}>← Back to Lobby</button>
        <h1>Game: {gameData.gameId}</h1>
      </header>
      
      <div className="game-info">
        <p>Status: {gameData.status}</p>
        <p>Current Turn: {gameData.currentTurn}</p>
        <p>Deciding Player: {gameData.decidingPlayerName}</p>
        <p>Players: {gameData.playerCount}</p>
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

export default Game;