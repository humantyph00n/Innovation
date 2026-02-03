// Custom components
import List from "./List";
import Game from "./Game";

// Custom hooks
import { useAuth } from "../Context/AuthContext";

function ActiveGames({ games }) {
  const { user } = useAuth();

  // Filter games for active games section - games where user is currently seated
  const activeGames = games.filter(g => {
    if (!user?.id || !g.currentPlayerIDs || g.activePlayerID === user.id) return false;
    return g.currentPlayerIDs.includes(user.id);
  });

  return (
    <div className="lobby-content">
      <div className="section-header">
        <h1>Active games</h1>
      </div>
      <List>
        {activeGames.length > 0 ? (
          activeGames.map((g, index) => <Game key={g.gameID} gameID={g.gameID} gameName={g.gameName} />)
        ) : (
          <div className="no-games-message">No active games.</div>
        )}
      </List>
    </div>
  );
}
    
export default ActiveGames;