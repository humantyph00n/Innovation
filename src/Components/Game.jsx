// Custom hooks
import { useNavigate } from 'react-router-dom';

import "./Game.css";

function Game({ gameName, gameID}) {
  const navigate = useNavigate();

  return (
    <div className="game" onClick={() => navigate(`/game/${gameID}`)}>
      <div className="game-content">
        <h3 className="game-name">{gameName}</h3>
        <h3 className="game-id">ID: {gameID}</h3>
      </div>
    </div>
  );
}

export default Game;