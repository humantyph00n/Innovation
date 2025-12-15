
require('dotenv').config();

import { use, useEffect, useState } from "react";

function lobby() {
  const [table, setTable] = useState("");

  useEffect(() => {
    // listen for lobby data from server
    const eventSource = new EventSource(`http://localhost:${process.env.PORT || 30128}/`);

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setTable(data.table || "No table assigned");
    }

    return () => eventSource.close();
  }, []);

  return (
    <div>
      <h1>Lobby</h1>
      <p>Your table: {table}</p>
    </div>
  );
}

export default lobby;