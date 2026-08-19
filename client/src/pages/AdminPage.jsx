import React, { useState, useEffect } from 'react';
import api from '../services/api';
import RoleBadge from '../components/RoleBadge';
import { Lock, Shield, Crown, Users, CheckCircle2, ShieldAlert } from 'lucide-react';

const AdminPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAdminStats = async () => {
      try {
        const res = await api.get('/users');
        setUsers(res.data.users || []);
      } catch (err) {
        console.error('Admin page fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadAdminStats();
  }, []);

  const adminCount = users.filter((u) => u.role === 'admin').length;
  const managerCount = users.filter((u) => u.role === 'manager').length;
  const userCount = users.filter((u) => u.role === 'user').length;

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <div style={{ padding: '0.5rem', borderRadius: '12px', background: 'rgba(236, 72, 153, 0.15)', color: 'var(--role-admin-text)' }}>
            <Lock size={24} />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white' }}>
            System Administration & RBAC Controls
          </h1>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Exclusive Admin Panel. Full system authorization level reached (HTTP 200 on Admin Routes).
        </p>
      </div>

      {/* Admin Metrics Cards */}
      <div className="grid-3" style={{ marginBottom: '2rem' }}>
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Accounts</span>
            <Users size={20} style={{ color: 'var(--primary)' }} />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'white', marginTop: '0.5rem' }}>
            {users.length}
          </div>
        </div>

        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>System Admins</span>
            <Crown size={20} style={{ color: 'var(--role-admin-text)' }} />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'white', marginTop: '0.5rem' }}>
            {adminCount}
          </div>
        </div>

        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Managers & Users</span>
            <ShieldAlert size={20} style={{ color: 'var(--role-manager-text)' }} />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'white', marginTop: '0.5rem' }}>
            {managerCount + userCount}
          </div>
        </div>
      </div>

      {/* Security Policies Overview */}
      <div className="glass-card">
        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Shield size={20} style={{ color: 'var(--success)' }} />
          Enforced Backend Security Matrix
        </h3>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Security Feature</th>
                <th>Technology Used</th>
                <th>Enforcement Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ fontWeight: 700, color: 'white' }}>Password Storage</td>
                <td>bcryptjs (Salt Rounds: 10)</td>
                <td><span className="status-pill status-200"><CheckCircle2 size={12} inline="true" /> Enforced</span></td>
              </tr>
              <tr>
                <td style={{ fontWeight: 700, color: 'white' }}>JWT Expiration & Signing</td>
                <td>jsonwebtoken (15m expiration)</td>
                <td><span className="status-pill status-200"><CheckCircle2 size={12} inline="true" /> Enforced</span></td>
              </tr>
              <tr>
                <td style={{ fontWeight: 700, color: 'white' }}>Google OAuth 2.0</td>
                <td>Official OpenID / OAuth 2.0</td>
                <td><span className="status-pill status-200"><CheckCircle2 size={12} inline="true" /> Active</span></td>
              </tr>
              <tr>
                <td style={{ fontWeight: 700, color: 'white' }}>HTTP Security Headers</td>
                <td>Helmet.js</td>
                <td><span className="status-pill status-200"><CheckCircle2 size={12} inline="true" /> Active</span></td>
              </tr>
              <tr>
                <td style={{ fontWeight: 700, color: 'white' }}>Rate Limiting</td>
                <td>express-rate-limit (50 req / 15 min)</td>
                <td><span className="status-pill status-200"><CheckCircle2 size={12} inline="true" /> Active</span></td>
              </tr>
              <tr>
                <td style={{ fontWeight: 700, color: 'white' }}>Role Access Control</td>
                <td>authenticateToken() & authorizeRoles()</td>
                <td><span className="status-pill status-200"><CheckCircle2 size={12} inline="true" /> Enforced</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
