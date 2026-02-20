// Custom hooks
import { useGame } from "../Hooks/useGame";

import "./Game.css";

function Game({ gameName, gameID}) {
  const { redirectToGame } = useGame();

  return (
    <div className="game" onClick={() => redirectToGame(gameID)}>
      <div className="game-content">
        <h3 className="game-name">{gameName}</h3>
        <h3 className="game-id">ID: {gameID}</h3>
      </div>
    </div>
  );
}

export default Game;