// src/Components/Header.jsx
import { useAuth } from "../Context/AuthContext";

import "./Header.css";

function Header() {
  const { logout } = useAuth();
  
  return (
    <nav className="navbar">
      <div className="nav-menu">
        <button id="logoutBtn" className="btn btn-secondary" onClick={logout}>Logout</button>
      </div>
    </nav>
  );
}

export default Header;