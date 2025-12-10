// lobby.js - Handles lobby functionality

document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logoutBtn');
    const userDisplay = document.getElementById('userDisplay');
    const usernameSpan = document.getElementById('username');
    const emailSpan = document.getElementById('email');
    const memberSinceSpan = document.getElementById('memberSince');
    const messageDiv = document.getElementById('message');
    const createTableBtn = document.getElementById('createTableBtn');
    const tableNameInput = document.getElementById('tableNameInput');

    // Check authentication and load user data
    checkAuthAndLoadUser();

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
                    showMessage('Table created successfully! Redirecting...', 'success');
                    // Redirect to the table page
                    setTimeout(() => {
                        window.location.href = data.redirectUrl;
                    }, 1000);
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
                        window.location.href = '/login.html';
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
                window.location.href = '/login.html';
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
                    window.location.href = '/login.html';
                } else {
                    showMessage('Failed to load user data', 'error');
                }
            }
        } catch (error) {
            console.error('Error loading user data:', error);
            showMessage('Failed to load user data', 'error');
        }
    }

    // // Display user information
    // function displayUserInfo(user) {
    //     if (usernameSpan) {
    //         usernameSpan.textContent = user.username;
    //     }
    //     if (emailSpan) {
    //         emailSpan.textContent = user.email;
    //     }
    //     if (memberSinceSpan) {
    //         const date = new Date(user.createdAt);
    //         memberSinceSpan.textContent = date.toLocaleDateString('en-US', {
    //             year: 'numeric',
    //             month: 'long',
    //             day: 'numeric'
    //         });
    //     }
    // }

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
});