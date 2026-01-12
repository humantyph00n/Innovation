import Background from "../Components/Background";
import Header from "../Components/Header";
import TableList from "../Components/TableList";

import { useCreateTableModal } from "../Hooks/useCreateTableModal";

import "./Lobby.css";

function Lobby() {
  const { openCreateTableModal } = useCreateTableModal();

  return (
    <>
      <Background />
      <div className="UI">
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
      </div>
    </>
  );
}

export default Lobby;