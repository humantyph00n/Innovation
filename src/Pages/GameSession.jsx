import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Application } from '@pixi/react';
import { Text } from 'pixi.js';

// Custom Components
import Sidebar from '../Components/Sidebar';

// Custom hooks
import { useGameData } from '../Hooks/useGameData';
// import { useGameRender } from '../Hooks/useGameRender';

import "./GameSession.css";

function GameSession() {
  const { gameID, gameData, fetchGameData } = useGameData();
  const navigate = useNavigate();
  const parentRef = useRef(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);

  useEffect(() => {
    if (gameID) {
      fetchGameData(gameID);
    }
  }, [gameID]);

  if (!gameData) return (
    <div className="game-page">
      <header>
        <button onClick={() => navigate('/lobby')}>← Back to Lobby</button>
        <h1>Game session not found</h1>
      </header>
    </div>
  );

  return (
    <div className="app-container">
      <Sidebar isCollapsed={isSidebarCollapsed} setIsCollapsed={setIsSidebarCollapsed} />
      <div className={`game-page ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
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
        <div className={`game-canvas-container ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`} ref={parentRef}>
          <Application
            resizeTo={parentRef}
            backgroundColor={0x1099bb} // Hex color without '#' prefix
          />
        </div>
      </div>
    </div>
  );
}

export default GameSession;