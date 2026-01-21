// Custom components
import Background from "../Components/Background";
import UI from "../Components/UI";
import Header from "../Components/Header";
import TableList from "../Components/TableList";

// Custom hooks
import { useTableData } from '../Hooks/useTableData';
import { useCreateTableModal } from "../Hooks/useCreateTableModal";

// Styles
import "./Lobby.css";

function Lobby() {
  const { tables } = useTableData();
  const { openCreateTableModal } = useCreateTableModal();

  return (
    <>
      <Background />
      <UI>
        <Header />
        <div className="lobby-content">
          <div className="section-header">
            <h1>Joined tables</h1>
          </div>
          <TableList tables={tables} />
        </div>
        <div className="lobby-content">
          <div className="section-header">
            <h1>Open tables</h1>
            <button onClick={openCreateTableModal} id="openModal" className="btn-icon-plus" aria-label="Create new table">+</button>
          </div>
          <TableList tables={tables} />
        </div>
      </UI>
    </>
  );
}

export default Lobby;