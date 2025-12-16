
require('dotenv').config();

import { useEffect, useState } from "react";

import Background from "./components/Background";
import Header from "./components/Header";

function lobby() {
  const [tables, setTables] = useState("");

  useEffect(() => {
    // listen for lobby data from server
    const eventSource = new EventSource(`http://localhost:${process.env.PORT || 30128}/`);

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setTables((prevFacts) => [...prevFacts, data.table]);
    }

    return () => { eventSource.close(); };
  }, []);

  return (
    <>
      <Background />
      <Header />
      <div class="container">
        <div class="lobby-content">
          <div class="welcome-card">
            <div class="section-header">
              <h1>Open tables</h1>
              <button id="toggleCreateTable" class="btn-icon-plus" aria-label="Create new table">
                <span class="plus-icon">+</span>
              </button>
            </div>

            {/* Games list */}
            <div id="openGamesList" class="games-list">
              {/* Dynamic content: list of open games will be populated here */}
              <div class="no-games-message">No open games available. Create one to get started!</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default lobby;