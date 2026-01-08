// src/Components/Header.jsx
import "./Header.css";
import { useLogout } from "../Hooks/useLogout";

function Header({onLogout}) {
  const { handleLogout } = useLogout( onLogout );

  return (
    <nav className="navbar">
      <div className="nav-menu">
        <button id="logoutBtn" className="btn btn-secondary" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}

export default Header;