// src/hooks/useLogin.js
import { useState } from 'react';

export function useLogin( onLogin ) {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch initial tables data
    const fetchTables = async () => {
      try {
        const response = await fetch('http://localhost:30128/api/tables', {
          credentials: 'include'
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch tables');
        }
        
        const data = await response.json();
        if (data.success) {
          setTables(data.tables || []);
        }
      } catch (err) {
        console.error('Error fetching tables:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTables();

    // Set up SSE for real-time updates
    const eventSource = new EventSource('http://localhost:30128/api/tables/data');

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setTables((tables) => { 
        if (data.action === 'add') return [...tables, data.table];
        if (data.action === 'remove') return tables.filter(t => t.id !== data.table.id);
        if (data.action === 'update') {
          return tables.map(t => t.id === data.table.id ? data.table : t);
        }
        return tables;
      });
    };

    eventSource.onerror = (error) => {
      console.error('SSE error:', error);
      eventSource.close();
    };

    return () => { 
      eventSource.close(); 
    };
  }, []);
}