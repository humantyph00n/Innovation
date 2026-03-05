// src/Pages/GameSession.jsx
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Application } from '@pixi/react';
import { Text } from 'pixi.js';

// Custom hooks
import { useGameData } from '../Hooks/useGameData';
// import { useGameRender } from '../Hooks/useGameRender';

function GameSession() {
  const { gameID, gameData, fetchGameData } = useGameData();
  // const canvasRef = useRef(null);
  // const { initializePixi, updateGameState, cleanup } = useGameRender(canvasRef);
  const navigate = useNavigate();

  useEffect(() => {
    if (gameID) {
      fetchGameData(gameID);
    }
  }, [gameID]);

  const parentRef = useRef(null);

  // useEffect(() => {
  //   if (gameData && canvasRef.current) {
  //     initializePixi();
  //     updateGameState(gameData);
  //   }

  //   return () => cleanup();
  // }, [gameData]);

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
          <p>Current Turn: {gameData.turn}</p>
          <p>Users: {gameData.playerNames.length}</p>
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
      <div className="game-canvas-container" ref={parentRef}>
        <Application
          // width={800} 
          // height={600} 
          resizeTo={parentRef}
          backgroundColor={0x1099bb} // Hex color without '#' prefix
        />
        {/* Pixi.js Game Canvas */}
        {/* <div className="game-canvas-container"> */}
        {/* <canvas ref={canvasRef} className="game-canvas" /> */}
        {/* </div> */}

        {/* Action Panel */}
        {/* <div className="action-panel"> */}
        {/* Game action buttons will go here */}
        {/* </div> */}
      </div>
    </div>
  );
}

export default GameSession;