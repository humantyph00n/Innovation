
require('dotenv').config();

import { useEffect, useState } from "react";

import Background from "./Background";
import Header from "./Header";
import TableItem from "./TableItem";

function lobby() {
  const [tables, setTables] = useState("");

  useEffect(() => {
    // listen for lobby data from server
    const eventSource = new EventSource(`http://localhost:${process.env.PORT || 30128}/lobby`);

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setTables((tables) => { 
        if (data.action === 'add') return [...tables, data.table];
        if (data.action === 'remove') return tables.filter(t => t.id !== data.table.id);
      });
    };

    // return () => { eventSource.close(); };
  }, []);

  return (
    <>
      <Background />
      <Header />
      <div class="UI">
        <div class="lobby-content">
          <div class="welcome-card">
            <div class="section-header">
              <h1>Open tables</h1>
              <button id="openModal" class="btn-icon-plus" aria-label="Create new table">
                <span class="plus-icon">+</span>
              </button>
            </div>

            {/* Tables list */}
            <div id="openTablesList" class="tables-list">
              {/* Dynamic content: list of open tables will be populated here */}
              {tables.map((table) => <TableItem key={table.id} {...table} />)}
              <div class="no-tables-message">No open tables available.</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default lobby;