import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function FlameMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2C12 2 6 8 6 13.5C6 17.6 8.9 21 12.5 21C16.1 21 19 17.9 19 14.5C19 12 17.5 10.5 16.5 9.5C16.8 11 16 12 15 12C15.5 9 13.5 6.5 12 6C12.6 8 11 9 10 10.5C9.3 11.6 9 12.7 9 13.5C9 15 10 16 11 16C10 14.5 10.5 13 12 11.5C13.2 13 12 15 13 16.5C13.7 17.5 15 17 15 15.5C15 14.5 14.5 13.8 14.5 13.8C15.3 14.4 16 15.4 16 16.5C16 18.4 14.4 20 12.5 20C10.1 20 8 17.8 8 15C8 10.5 12 6.5 12 2Z"
        fill="var(--ember)"
      />
    </svg>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="topbar">
      <Link to="/" className="brand">
        <FlameMark />
        Ember
      </Link>

      <nav className="nav-links">
        {!user && (
          <>
            <NavLink to="/login" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              Log in
            </NavLink>
            <NavLink to="/register" className="btn btn-primary btn-sm">
              Get started
            </NavLink>
          </>
        )}

        {user && (
          <>
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              Dashboard
            </NavLink>
            <NavLink to="/predict" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              Prediction
            </NavLink>
            <NavLink to="/history" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              History
            </NavLink>
            {user.role === "admin" && (
              <NavLink to="/admin" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
                Admin
              </NavLink>
            )}
            <NavLink to="/profile" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              Profile
            </NavLink>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
              Log out
            </button>
          </>
        )}
      </nav>
    </header>
  );
}
