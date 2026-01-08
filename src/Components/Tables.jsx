import { useState, useEffect } from 'react'
import List from "../Components/List";
import TableItem from "../Components/TableItem";

function Tables() {
  const [tables, setTables] = useState([]);

  useEffect(() => {
    const eventSource = new EventSource('http://localhost:30128/api/tables/data');

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setTables((tables) => { 
        if (data.action === 'add') return [...tables, data.table];
        if (data.action === 'remove') return tables.filter(t => t.id !== data.table.id);
      });
    };

    return () => { eventSource.close(); };
  }, []);

  return (
    <>
      <List>
      {tables.length > 0 ? (
        tables.map((table) => <TableItem key={table.id} {...table} />)
      ) : (
        <div className="no-tables-message">No open tables available.</div>
      )}
      </List>
    </>
  );
}

export default Tables;