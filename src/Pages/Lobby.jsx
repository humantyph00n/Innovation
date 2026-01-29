// Custom components
import Background from "../Components/Background";
import UI from "../Components/UI";
import Header from "../Components/Header";
import TableList from "../Components/TableList";

// Custom hooks
import { useAuth } from "../Context/AuthContext";
import { useTableData } from '../Hooks/useTableData';
import { useCreateTableModal } from "../Hooks/useCreateTableModal";

// Styles
import "./Lobby.css";

function Lobby() {
  const { user } = useAuth();
  const { tables } = useTableData();
  const { openCreateTableModal } = useCreateTableModal();

  // Filter tables for joined tables section - tables where user is currently seated
  const joinedTables = tables.filter(table => {
    if (!user?.id || !table.currentPlayerIDs) return false;
    return table.currentPlayerIDs.includes(user.id);
  });

  // Filter tables for open tables section - tables with open seats where user is not seated
  const openTables = tables.filter(table => {
    if (!user?.id || !table.currentPlayerIDs) return false;
    const isUserSeated = table.currentPlayerIDs.includes(user.id);
    const hasOpenSeats = table.maxSeats - table.currentPlayerIDs.length;
    return hasOpenSeats && !isUserSeated;
  });

  return (
    <>
      <Background />
      <UI>
        <Header />
        <div className="lobby-content">
          <div className="section-header">
            <h1>Awaiting actions</h1>
          </div>
        </div>
        <div className="lobby-content">
          <div className="section-header">
            <h1>Active games</h1>
          </div>
        </div>
        <div className="lobby-content">
          <div className="section-header">
            <h1>Joined tables</h1>
          </div>
          <TableList tables={joinedTables} />
        </div>
        <div className="lobby-content">
          <div className="section-header">
            <h1>Open tables</h1>
            <button onClick={openCreateTableModal} id="openModal" className="btn-icon-plus" aria-label="Create new table">+</button>
          </div>
          <TableList tables={openTables} />
        </div>
      </UI>
    </>
  );
}

export default Lobby;