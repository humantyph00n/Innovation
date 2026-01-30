
# Fetching Tables Data on Lobby Navigation

## Current Issue
The `Tables` component only listens for SSE updates but doesn't fetch the initial list of tables when navigating to `/lobby`.

## Solution Options

### Option 1: Update Tables Component (Recommended)
Add an initial fetch in the `Tables` component to get existing tables when it mounts.

```javascript
// src/Components/Tables.jsx
import { useState, useEffect } from 'react'
import List from "../Components/List";
import TableItem from "../Components/TableItem";

export default function Tables() {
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
      } catch (error) {
        console.error('Error fetching tables:', error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTables();

    // Set up SSE for real-time updates
    const eventSource = new EventSource('http://localhost:30128/tables/data');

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

  if (loading) {
    return <div className="loading">Loading tables...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  return (
    <List>
      {tables.length > 0 ? (
        tables.map((table) => <TableItem key={table.id} {...table} />)
      ) : (
        <div className="no-tables-message">No open tables available.</div>
      )}
    </List>
  );
}
```

### Option 2: Fetch in Lobby Component
Alternatively, fetch tables data in the Lobby component and pass it down:

```javascript
// src/Pages/Lobby.jsx
import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import Background from "../Components/Background";
import Header from "../Components/Header";
import CreateTableModal from "../Components/CreateTableModal";
import Tables from "../Components/Tables";

function Lobby() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tablesData, setTablesData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { logout } = useAuth();

  useEffect(() => {
    const fetchTables = async () => {
      try {
        const response = await fetch('http://localhost: