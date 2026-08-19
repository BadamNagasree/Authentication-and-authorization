import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RoleBadge from './RoleBadge';
import { Shield, LayoutDashboard, User as UserIcon, Users, Lock, LogOut } from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isManagerOrAdmin = user && (user.role === 'manager' || user.role === 'admin');
  const isAdmin = user && user.role === 'admin';

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to={isAuthenticated ? '/dashboard' : '/login'} className="navbar-brand">
          <div className="brand-icon">
            <Shield size={22} />
          </div>
          <span>RBAC Auth</span>
        </Link>

        {isAuthenticated ? (
          <ul className="navbar-links">
            <li>
              <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <LayoutDashboard size={16} />
                <span>Dashboard</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <UserIcon size={16} />
                <span>Profile</span>
              </NavLink>
            </li>

            {isManagerOrAdmin && (
              <li>
                <NavLink to="/users" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <Users size={16} />
                  <span>Users</span>
                </NavLink>
              </li>
            )}

            {isAdmin && (
              <li>
                <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <Lock size={16} />
                  <span>Admin</span>
                </NavLink>
              </li>
            )}

            <li className="user-profile-badge">
              <div className="user-info-text">
                <span className="user-name">{user.name}</span>
                <span className="user-email">{user.email}</span>
              </div>
              <RoleBadge role={user.role} />
              <button
                onClick={handleLogout}
                className="btn btn-secondary"
                style={{ padding: '0.4rem 0.6rem', marginLeft: '0.5rem' }}
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            </li>
          </ul>
        ) : (
          <ul className="navbar-links">
            <li>
              <NavLink to="/login" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Sign In
              </NavLink>
            </li>
            <li>
              <Link to="/register" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
                Register
              </Link>
            </li>
          </ul>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
