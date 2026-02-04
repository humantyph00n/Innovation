// Custom components
import List from "./List";
import Table from "./Table";

// Custom hooks
import { useAuth } from "../Context/AuthContext";
import { useCreateTableModal } from "../Hooks/useCreateTableModal";
import { useOpenTableModal } from "../Hooks/useOpenTableModal";

function OpenTables({ tables }) {
  const { user } = useAuth();
  const { openCreateTableModal } = useCreateTableModal();

  // Filter tables for open tables section - tables with open seats where user is not seated
  const openTables = tables.filter(table => {
    if (!user?.id || !table.currentPlayerIDs) return false;
    const hasOpenSeats = table.maxSeats - table.currentPlayerIDs.length;
    const isUserSeated = table.currentPlayerIDs.includes(user.id);
    return hasOpenSeats && !isUserSeated;
  });

  return (
    <div className="lobby-content">
      <div className="section-header">
        <h1>Open tables</h1>
        <button onClick={openCreateTableModal} id="openModal" className="btn-icon-plus" aria-label="Create new table">+</button>
      </div>
      <List>
        {openTables.length > 0 ? (
          openTables.map((t, index) => <Table key={t.tableID} tableID={t.tableID} tableName={t.tableName} tableHook={useOpenTableModal} />)
        ) : (
          <div className="no-tables-message">No open tables available.</div>
        )}
      </List>
    </div>
  );
}

export default OpenTables;