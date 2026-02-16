// src/hooks/useTableData.js
import { useState, useEffect } from 'react';

export function useLobbyData( dataType ) {
  const [tables, setTables] = useState([]);
  const [games, setGames] = useState([]);

  useEffect(() => {
    // Fetch initial lobby data
    const fetchLobbyData = async () => {
      try {
        const responseTables = await fetch('http://localhost:30128/api/tables', {
          method: 'GET',
          credentials: 'include'
        });
        
        if (!responseTables.ok) {
          throw new Error('Failed to fetch tables');
        }
        
        const data = await responseTables.json();
        if (data.success) {
          setTables(data.tables || []);
        }
      } catch (error) {
        console.error('Error fetching tables:', error);
      }

      try {
        const responseGames = await fetch('http://localhost:30128/api/games', {
          method: 'GET',
          credentials: 'include'
        });
        
        if (!responseGames.ok) {
          throw new Error('Failed to fetch games');
        }
        
        const data = await responseGames.json();
        if (data.success) {
          setGames(data.tables || []);
        }
      } catch (error) {
        console.error('Error fetching games:', error);
      }
    };

    fetchLobbyData();

    // Set up SSE for real-time updates
    const eventSource = new EventSource('http://localhost:30128/api/data', { 
      withCredentials: true 
    });

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
        if (data.type === 'table') {
            setTables((tables) => {
                if (data.action === 'add')
                    return [...tables, data.table];
                if (data.action === 'remove')
                    return tables.filter(t => t.tableID !== data.table.tableID);
                if (data.action === 'update') {
                    return tables.map(t => t.tableID === data.table.tableID ? data.table : t);
                }
                return tables;
            });
        }
        if (data.type === 'game')
        {
            setGames((games) => {
                return games;
            })
        }
    };

    eventSource.onerror = (e) => {
      console.error("[SSE] An error occurred with the connection to /api/data.", e);
      eventSource.close();
    };

    return () => { 
      eventSource.close(); 
    };
  }, []);

  return { tables, games };
}