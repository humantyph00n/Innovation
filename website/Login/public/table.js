// Get table ID from URL
const urlParams = new URLSearchParams(window.location.search);
const tableId = urlParams.get('id');

// Fetch and display table details
async function loadTableDetails() {
    try {
        const response = await fetch(`/api/tables/${tableId}`);
        const data = await response.json();
        
        if (data.success) {
            const table = data.table;
            
            // Update table name
            document.getElementById('tableName').textContent = table.name || `Table ${tableId}`;
            
            // Update players list
            const playersList = document.getElementById('playersList');
            playersList.innerHTML = '';
            
            // Show current players
            table.players.forEach(player => {
                const playerDiv = document.createElement('div');
                playerDiv.className = 'player-slot';
                playerDiv.textContent = player.name;
                playersList.appendChild(playerDiv);
            });
            
            // Show empty seats
            const emptySeats = table.maxPlayers - table.players.length;
            for (let i = 0; i < emptySeats; i++) {
                const emptyDiv = document.createElement('div');
                emptyDiv.className = 'player-slot empty';
                emptyDiv.textContent = 'Empty Seat';
                playersList.appendChild(emptyDiv);
            }
            
            // Update game configuration
            const config = table.config || {};
            document.getElementById('expansions').textContent = 
                config.expansions && config.expansions.length > 0 
                    ? config.expansions.join(', ') 
                    : 'None';
            document.getElementById('teams').textContent = 
                config.teams ? 'Enabled' : 'Disabled';
            document.getElementById('parley').textContent = 
                config.parley ? 'Enabled' : 'Disabled';
        }
    } catch (error) {
        console.error('Error loading table details:', error);
        document.getElementById('tableName').textContent = 'Error loading table';
    }
}

async function leaveTable() {
    try {
        const response = await fetch(`/api/tables/${tableId}/leave`, {
            method: 'POST'
        });
        const data = await response.json();
        
        if (data.success) {
            window.location.href = '/lobby.html';
        } else {
            alert('Failed to leave table: ' + data.message);
        }
    } catch (error) {
        console.error('Error leaving table:', error);
        alert('Error leaving table');
    }
}

// Load table details on page load
if (tableId) {
    loadTableDetails();
    // Refresh table details every 5 seconds
    setInterval(loadTableDetails, 5000);
} else {
    document.getElementById('tableName').textContent = 'No table ID provided';
}