// src/hooks/useTableData.js
import { useState, useEffect } from 'react';

export function useTableData(  ) {
  const [tables, setTables] = useState([]);
  //const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch initial tables data
    const fetchTableData = async () => {
      try {
        const response = await fetch('http://localhost:30128/api/tables', {
          method: 'GET',
          credentials: 'include'
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch tables');
        }
        
        const data = await response.json();
        if (data.success) {
          setTables(data.tables || []);
        }
      } catch (error) {
        console.error('Error fetching tables:', error);
      }
    };

    fetchTableData();

    // Set up SSE for real-time updates
    const eventSource = new EventSource('http://localhost:30128/api/tables/data', { 
      withCredentials: true 
    });

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setTables((tables) => {
        if (data.action === 'list') {
          // Initial table list from server
          return data.tables || [];
        }
        if (data.action === 'add')
          return [...tables, data.table];
        if (data.action === 'remove')
          return tables.filter(t => t.tableID !== data.table.tableID);
        if (data.action === 'update') {
          return tables.map(t => t.tableID === data.table.tableID ? data.table : t);
        }
        return tables;
      });
    };

    eventSource.onerror = (e) => {
      console.error("[SSE] An error occurred while attempting to connect /tables/data.", e);
      eventSource.close();
    };

    return () => { 
      eventSource.close(); 
    };
  }, []);

  return { tables };
}