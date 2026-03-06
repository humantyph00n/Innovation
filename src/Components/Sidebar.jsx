// src/Components/Sidebar.jsx
import { useState } from "react";
import { useAuth } from "../Context/AuthContext";
import "./Sidebar.css";

function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const { user } = useAuth();

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "🏠", path: "/" },
    { id: "lobby", label: "Game Lobby", icon: "🎮", path: "/lobby" },
    { id: "profile", label: "Profile", icon: "👤", path: "/profile" },
    { id: "settings", label: "Settings", icon: "⚙️", path: "/settings" },
    { id: "help", label: "Help", icon: "❓", path: "/help" }
  ];

  const handleMenuClick = (item) => {
    console.log(`Navigating to ${item.label}`);
    // Add navigation logic here
  };

  return (
    <div className={`sidebar ${isCollapsed ? 'collapsed' : 'expanded'}`}>
      <div className="sidebar-header">
        <button 
          className="sidebar-toggle" 
          onClick={toggleSidebar}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? "→" : "←"}
        </button>
        {!isCollapsed && (
          <div className="sidebar-title">
            <h3>Innovation</h3>
          </div>
        )}
      </div>

      {/* <div className="sidebar-content">
        {!isCollapsed && user && (
          <div className="user-info">
            <div className="user-avatar">
              {user.username ? user.username.charAt(0).toUpperCase() : "U"}
            </div>
            <div className="user-details">
              <span className="username">{user.username || "User"}</span>
              <span className="user-status">Online</span>
            </div>
          </div>
        )}

        <nav className="sidebar-nav">
          <ul className="nav-list">
            {menuItems.map((item) => (
              <li key={item.id} className="nav-item">
                <button
                  className="nav-link"
                  onClick={() => handleMenuClick(item)}
                  title={isCollapsed ? item.label : ""}
                >
                  <span className="nav-icon">{item.icon}</span>
                  {!isCollapsed && <span className="nav-label">{item.label}</span>}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div> */}

      <div className="sidebar-footer">
        {!isCollapsed && (
          <div className="footer-info">
            <small>© 2024 Innovation Game</small>
          </div>
        )}
      </div>
    </div>
  );
}

export default Sidebar;