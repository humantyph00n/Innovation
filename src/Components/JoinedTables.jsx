// Custom components
import List from "./List";
import Table from "./Table";

// Custom hooks
import { useAuth } from "../Context/AuthContext";

function JoinedTables({ tables }) {
  const { user } = useAuth();

  // Filter tables for joined tables section - tables where user is currently seated
  const joinedTables = tables.filter(table => {
    if (!user?.id || !table.currentPlayerIDs) return false;
    return table.currentPlayerIDs.includes(user.id);
  });

  return (
    <div className="lobby-content">
      <div className="section-header">
        <h1>Joined tables</h1>
      </div>
      <List>
        {joinedTables.length > 0 ? (
          joinedTables.map((t, index) => <Table key={t.tableID} tableID={t.tableID} tableName={t.tableName} isJoined={true} />)
        ) : (
          <div className="no-tables-message">No joined tables.</div>
        )}
      </List>
    </div>
  );
}
    
export default JoinedTables;