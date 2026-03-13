import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';

export default function Layout() {
  const navigate = useNavigate();
  const username = localStorage.getItem('username') || 'Therapist';

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/login');
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          TherapistApp
          <span>Practice Management</span>
        </div>
        <nav>
          <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'active' : ''}>
            📊 Dashboard
          </NavLink>
          <NavLink to="/clients" className={({ isActive }) => isActive ? 'active' : ''}>
            👥 Clients
          </NavLink>
          <NavLink to="/appointments" className={({ isActive }) => isActive ? 'active' : ''}>
            📅 Appointments
          </NavLink>
        </nav>
        <div className="sidebar-footer">
          <span>{username}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </aside>
      <main className="main">
        <div className="page">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
