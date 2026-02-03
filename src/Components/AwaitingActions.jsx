// Custom components
import List from "./List";
import Game from "./Game";

// Custom hooks
import { useAuth } from "../Context/AuthContext";

function AwaitingActions({ games }) {
  const { user } = useAuth();

  // Filter games for active games section - games where user is currently seated
  const AwaitingActions = games.filter(g => {
    if (!user?.id || !g.currentPlayerIDs ) return false;
    return g.activePlayerID === user.id;
  });

  return (
    <div className="lobby-content">
      <div className="section-header">
        <h1>Awaiting Actions</h1>
      </div>
      <List>
        {AwaitingActions.length > 0 ? (
          AwaitingActions.map((g, index) => <Game key={g.gameID} gameID={g.gameID} gameName={g.gameName} />)
        ) : (
          <div className="no-games-message">No active games.</div>
        )}
      </List>
    </div>
  );
}
    
export default AwaitingActions;