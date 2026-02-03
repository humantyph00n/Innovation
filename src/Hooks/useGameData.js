// src/hooks/useGameData.js
import { useState, useEffect } from 'react';

export function useGameData(  ) {
  const [games, setGames] = useState([]);

  useEffect(() => {
    // Fetch initial tables data
    const fetchGameData = async () => {
      try {
        const response = await fetch('http://localhost:30128/api/games', {
          method: 'GET',
          credentials: 'include'
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch games');
        }
        
        const data = await response.json();
        if (data.success) {
          setGames(data.games || []);
        }
      } catch (error) {
        console.error('Error fetching games:', error);
      }
    };

    fetchGameData();

    // Set up SSE for real-time updates
    const eventSource = new EventSource('http://localhost:30128/api/games/data', { 
      withCredentials: true 
    });

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setGames((games) => {
        if (data.action === 'list') {
          // Initial game list from server
          return data.games || [];
        }
        if (data.action === 'add')
          return [...games, data.game];
        if (data.action === 'remove')
          return games.filter(g => g.gameID !== data.game.gameID);
        if (data.action === 'update') {
          return games.map(g => g.gameID === data.game.gameID ? data.game : g);
        }
        return games;
      });
    };

    eventSource.onerror = (e) => {
      console.error("[SSE] An error occurred while attempting to connect /games/data.", e);
      eventSource.close();
    };

    return () => { 
      eventSource.close(); 
    };
  }, []);

  return { games };
}