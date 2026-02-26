// src/Pages/GameSession.jsx
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameData } from '../Hooks/useGameData';
import { useGameRender } from '../Hooks/usePixiGame';

function GameSession() {
  const { gameID, gameData, fetchGameData } = useGameData();
  const canvasRef = useRef(null);
  const { initializePixi, updateGameState, cleanup } = useGameRender(canvasRef);
  const navigate = useNavigate();

  useEffect(() => {
    if (gameID) {
      fetchGameData(gameID);
    }
  }, [gameID]);

  useEffect(() => {
    if (gameData && canvasRef.current) {
      initializePixi();
      updateGameState(gameData);
    }

    return () => cleanup();
  }, [gameData]);

  if (!gameData) return (
    <div className="game-page">
      <header>
        <button onClick={() => navigate('/lobby')}>← Back to Lobby</button>
        <h1>Game session not found</h1>
      </header>
    </div>
  );

  return (
    <div className="game-page">
      {/* React UI Layer */}
      <header>
        <button onClick={() => navigate('/lobby')}>← Back to Lobby</button>
        <h1>Game: {gameData.gsName}</h1>
      </header>
      
      <div className="game-layout">
        {/* Game Info Panel */}
        <div className="game-info-panel">
          <div className="turn-info">Turn: {gameData.gsTurn}</div>
          <div className="players-list">
            {gameData.gsPlayerNames.map((player, index) => (
              <div key={index} className={`player ${gameData.gsDecidingPlayers.includes(gameData.gsPlayerIDs[index]) ? 'active' : ''}`}>
                {player}
              </div>
            ))}
          </div>
        </div>

        {/* Pixi.js Game Canvas */}
        <div className="game-canvas-container">
          <canvas ref={canvasRef} className="game-canvas" />
        </div>

        {/* Action Panel */}
        <div className="action-panel">
          {/* Game action buttons will go here */}
        </div>
      </div>
    </div>
  );
}

export default GameSession;