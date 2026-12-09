import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="nav">
      <span className="brand">Banking System</span>
      <nav>
        {user ? (
          <>
            <NavLink to="/" end>Accounts</NavLink>
            <NavLink to="/transfer">Send money</NavLink>
            <NavLink to="/history">History</NavLink>
            <NavLink to="/funding">Funding</NavLink>
            <span className="muted who">{user.name}</span>
            <button className="btn ghost" onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/register">Create profile</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}