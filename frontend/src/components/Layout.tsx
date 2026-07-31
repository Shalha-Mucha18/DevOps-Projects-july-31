import { Link, NavLink, Outlet } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

export function Layout() {
  const { logout, user } = useAuth();

  return (
    <div className="layout">
      <header className="topbar">
        <Link to="/dashboard" className="brand">
          TeamFlow
        </Link>
        <nav>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/projects">Projects</NavLink>
          <NavLink to="/tasks">Tasks</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>
        <div className="topbar-actions">
          <span>{user?.full_name}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
