import "./Game.css";

function Game({ gameName, gameID, onClickHook }) {
  const onClickActions = onClickHook();

  const handleClick = () => {
    // Get the first (and typically only) function from the onClick hook
    const onClickFunction = Object.values(onClickActions)[0];
    onClickFunction(gameID);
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

export default Game;