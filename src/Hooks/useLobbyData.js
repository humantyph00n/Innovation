// src/hooks/useTableData.js
import { useState, useEffect } from 'react';

export function useLobbyData(dataType) {
  const [tables, setTables] = useState([]);
  const [games, setGames] = useState([]);

  useEffect(() => {
    let eventSource = null;

    // Fetch initial lobby data
    (async function() {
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
          setGames(data.games || []);
        }
      } catch (error) {
        console.error('Error fetching games:', error);
      }
    })();

    // Set up SSE for real-time updates
    (function setupSSE() {
      if (eventSource) {
        eventSource.close();
      }

      eventSource = new EventSource('http://localhost:30128/api/data', {
        withCredentials: true
      });

      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'table') {
          setTables((tables) => {
            switch (data.action) {
              case 'add':
                return [...tables, data.table];
              case 'remove':
                return tables.filter(t => t.tableID !== data.table.tableID);
              case 'update':
                return tables.map(t => t.tableID === data.table.tableID ? data.table : t);
              default:
                return tables;
            }
          });
        }
        if (data.type === 'game') {
          setGames((games) => {
            switch (data.action) {
              case 'start':
                return [...games, data.game];
              case 'remove':
                return games.filter(t => t.gameID !== data.game.gameID);
              case 'update':
                return games.map(t => t.gameID === data.game.gameID ? data.game : t);
              default:
                return games;
            }
          })
        }
      };

      eventSource.onerror = (e) => {
        console.error('[SSE] An error occurred with the connection to /api/data.', e);
        eventSource.close();

        // Attempt reconnection after delay
        setTimeout(() => {
          console.log('[SSE] Attempting to reconnect...');
          setupSSE();
        }, 5000);
      };
    })();

    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, []);

  return { tables, games };
}