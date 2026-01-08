import { useState } from "react";
import { useAuth } from "../Components/AuthManager";
import Background from "../Components/Background";
import Header from "../Components/Header";
import Tables from "../Components/Tables";
import CreateTableModal from "../Components/CreateTableModal";

import "./Lobby.css";

function Lobby() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { logout } = useAuth();

  const toggleModal = () => {
    setIsModalOpen(!isModalOpen);
  }

  return (
    <>
      <Background />
      <div className="UI">
      <Header onLogout={logout}/>
        <div className="lobby-content">
          <div className="welcome-card">
            <div className="section-header">
              <h1>Open tables</h1>
              <button onClick={toggleModal} id="openModal" className="btn-icon-plus" aria-label="Create new table">
                <span className="plus-icon">+</span>
              </button>
            </div>
            <Tables />
          </div>
        </div>
      </div>
      {isModalOpen && <CreateTableModal setIsModalOpen={setIsModalOpen} />}
    </>
  );
}

export default Lobby;