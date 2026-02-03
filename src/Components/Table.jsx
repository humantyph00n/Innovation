// hooks
import { useOpenGame } from "../Hooks/useOpenTableModal";

export default function Table({ gameName, gameID, onClick }) {
  const { openGame } = useOpenGame();

  const handleClick = () => {
    openGame(gameID);
  };

  return (
    <div className="game" onClick={handleClick}>
      <div className="game-content">
        <h3 className="game-name">{gameName}</h3>
        <h3 className="game-id">ID: {gameID}</h3>
      </div>
    </div>
  );
}