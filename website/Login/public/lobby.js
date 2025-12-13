
// lobby.js - Handles lobby functionality

document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logoutBtn');
    const userDisplay = document.getElementById('userDisplay');
    const messageDiv = document.getElementById('message');
    const createTableBtn = document.getElementById('createTableBtn');
    const tableNameInput = document.getElementById('tableNameInput');
    const toggleBtn = document.getElementById('toggleCreateTable');
    const modal = document.getElementById('createTableModal');
    const closeModalBtn = document.getElementById('closeModal');
    const openGamesList = document.getElementById('openGamesList');

    // SSE connection for real-time updates
    let eventSource = null;

    // Check authentication and load user data
    checkAuthAndLoadUser();
    
    // Initialize SSE connection and load tables
    initializeSSE();
    loadOpenTables();

    // Open modal when plus button is clicked
    if (toggleBtn && modal) {
        toggleBtn.addEventListener('click', () => {
            modal.style.display = 'flex';
            // Focus on input field
            if (tableNameInput) {
                setTimeout(() => tableNameInput.focus(), 100);
            }
        });
    }

    // Close modal functions
    function closeModal() {
        if (modal) {
            modal.style.display = 'none';
            if (tableNameInput) {
                tableNameInput.value = ''; // Clear input
            }
        }
    }

    // Close modal when X button is clicked
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }

    // Close modal when clicking outside
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay')) {
                closeModal();
            }
        });
    }

    // Add keyboard support for Enter key in input field
    if (tableNameInput) {
        tableNameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && createTableBtn) {
                createTableBtn.click();
            }
        });
    }

    // Handle create table
    if (createTableBtn) {
        createTableBtn.addEventListener('click', async () => {
            const tableName = tableNameInput.value.trim();
            
            if (!tableName) {
                showMessage('Please enter a table name', 'error');
                return;
            }

            try {
                const response = await fetch('/api/tables', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ tableName })
                });

                const data = await response.json();

                if (data.success) {
                    //showMessage('Table created successfully! Redirecting...', 'success');
                    
                    // Close the modal after successful creation
                    closeModal();
                    
                    // The table will appear via SSE event
                    showMessage('Table created successfully!', 'success');
                } else {
                    showMessage(data.message || 'Failed to create table', 'error');
                }
            } catch (error) {
                showMessage('Network error. Please try again.', 'error');
                console.error('Create table error:', error);
            }
        });
    }

    // Handle logout
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            try {
                const response = await fetch('/api/auth/logout', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });

                const data = await response.json();

                if (response.ok) {
                    showMessage('Logging out...', 'success');
                    setTimeout(() => {
                        window.location.href = '/';
                    }, 1000);
                } else {
                    showMessage('Logout failed', 'error');
                }
            } catch (error) {
                showMessage('Network error. Please try again.', 'error');
                console.error('Logout error:', error);
            }
        });
    }

    // Check authentication status and load user data
    async function checkAuthAndLoadUser() {
        try {
            // Check if user is authenticated
            const authResponse = await fetch('/api/auth/check');
            const authData = await authResponse.json();

            if (!authData.authenticated) {
                window.location.href = '/';
                return;
            }

            // Display username in navbar
            if (userDisplay) {
                userDisplay.textContent = `Welcome, ${authData.username}!`;
            }

            // Load full user data
            const userResponse = await fetch('/api/auth/user');
            const userData = await userResponse.json();

            if (userResponse.ok) {
                displayUserInfo(userData);
            } else {
                if (userResponse.status === 401) {
                    window.location.href = '/';
                } else {
                    showMessage('Failed to load user data', 'error');
                }
            }
        } catch (error) {
            console.error('Error loading user data:', error);
            showMessage('Failed to load user data', 'error');
        }
    }

    // Display user information
    function displayUserInfo(user) {
        // This function can be used to display user info if needed
        // Currently commented out as per original code
    }

    // Show message function
    function showMessage(text, type) {
        if (messageDiv) {
            messageDiv.textContent = text;
            messageDiv.className = `message ${type}`;
            
            // Auto-hide message after 5 seconds
            setTimeout(() => {
                messageDiv.className = 'message';
            }, 5000);
        }
    }

    // Initialize Server-Sent Events connection
    function initializeSSE() {
        if (eventSource) {
            eventSource.close();
        }

        eventSource = new EventSource('/api/tables/events');

        eventSource.onopen = () => {
            console.log('[SSE] Connection established');
        };

        eventSource.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                handleSSEMessage(data);
            } catch (error) {
                console.error('[SSE] Error parsing message:', error);
            }
        };

        eventSource.onerror = (error) => {
            console.error('[SSE] Connection error:', error);
            
            // Attempt to reconnect after 5 seconds
            setTimeout(() => {
                console.log('[SSE] Attempting to reconnect...');
                initializeSSE();
            }, 5000);
        };
    }

    // Handle SSE messages
    function handleSSEMessage(message) {
        switch (message.type) {
            case 'connected':
                console.log('[SSE] Connected to server');
                break;
            case 'heartbeat':
                // Keep-alive signal, no action needed
                break;
            case 'tableCreated':
                addTableToList(message.data);
                break;
            case 'tableDeleted':
                removeTableFromList(message.data.tableId);
                break;
            default:
                console.log('[SSE] Unknown message type:', message.type);
        }
    }

    // Load existing open tables
    async function loadOpenTables() {
        try {
            const response = await fetch('/api/tables');
            const data = await response.json();

            if (data.success && data.tables) {
                displayTables(data.tables);
            }
        } catch (error) {
            console.error('Error loading tables:', error);
        }
    }

    // Display all tables
    function displayTables(tables) {
        if (!openGamesList) return;

        if (tables.length === 0) {
            openGamesList.innerHTML = '<div class="no-games-message">No open games available. Create one to get started!</div>';
        } else {
            openGamesList.innerHTML = '';
            tables.forEach(table => {
                const tableElement = createTableElement(table);
                openGamesList.appendChild(tableElement);
            });
        }
    }

    // Create a table element
    function createTableElement(table) {
        const tableDiv = document.createElement('div');
        tableDiv.className = 'table-item';
        tableDiv.id = `table-${table.tableId}`;
        tableDiv.innerHTML = `
            <div class="table-info">
                <h3>${table.tableName}</h3>
                <p>Players: ${table.playerCount}/${table.maxPlayers}</p>
            </div>
            <button class="btn btn-primary join-btn" onclick="joinTable(${table.tableId})">Join</button>
        `;
        return tableDiv;
    }

    // Add a new table to the list
    function addTableToList(tableData) {
        if (!openGamesList) return;

        // Remove "no games" message if it exists
        const noGamesMsg = openGamesList.querySelector('.no-games-message');
        if (noGamesMsg) {
            noGamesMsg.remove();
        }

        // Add the new table
        const tableElement = createTableElement(tableData);
        openGamesList.appendChild(tableElement);
    }

    // Remove a table from the list
    function removeTableFromList(tableId) {
        if (!openGamesList) return;

        const tableElement = document.getElementById(`table-${tableId}`);
        if (tableElement) {
            tableElement.remove();
        }

        // Check if list is empty
        if (openGamesList.children.length === 0) {
            openGamesList.innerHTML = '<div class="no-games-message">No open games available. Create one to get started!</div>';
        }
    }

    // Join a table (global function for onclick)
    window.joinTable = async function(tableId) {
        try {
            const response = await fetch(`/api/tables/${tableId}/join`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();

            if (data.success) {
                showMessage('Joined table successfully! Redirecting...', 'success');
                setTimeout(() => {
                    window.location.href = `/table.html?id=${tableId}`;
                }, 1000);
            } else {
                showMessage(data.message || 'Failed to join table', 'error');
            }
        } catch (error) {
            showMessage('Network error. Please try again.', 'error');
            console.error('Join table error:', error);
        }
    };

    // Clean up SSE connection on page unload
    window.addEventListener('beforeunload', () => {
        if (eventSource) {
            eventSource.close();
        }
    });
});