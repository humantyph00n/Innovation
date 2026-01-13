// Custom components
import Background from "../Components/Background";
import UI from "../Components/UI";
import Header from "../Components/Header";
import TableList from "../Components/TableList";

// Custom hooks
import { useCreateTableModal } from "../Hooks/useCreateTableModal";

// Styles
import "./Lobby.css";

function Lobby() {
  const { openCreateTableModal } = useCreateTableModal();

  return (
    <>
      <Background />
      <UI>
      <Header />
        <div className="lobby-content">
          <div className="welcome-card">
            <div className="section-header">
              <h1>Open tables</h1>
              <button onClick={openCreateTableModal} id="openModal" className="btn-icon-plus" aria-label="Create new table">
                <span className="plus-icon">+</span>
              </button>
            </div>
            <TableList />
          </div>
        </div>
      </UI>
    </>
  );
}

export default Lobby;