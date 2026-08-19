import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Play, ShieldCheck, ShieldAlert, Lock, AlertTriangle } from 'lucide-react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const RoleTestPanel = () => {
  const { token, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [lastTest, setLastTest] = useState(null);

  const runTest = async (testName, requestFn) => {
    setLoading(true);
    setLastTest(null);
    const startTime = performance.now();

    try {
      const response = await requestFn();
      const endTime = performance.now();
      setLastTest({
        name: testName,
        status: response.status,
        statusText: response.statusText || 'OK',
        time: Math.round(endTime - startTime),
        data: response.data,
        isSuccess: response.status >= 200 && response.status < 300,
      });
    } catch (error) {
      const endTime = performance.now();
      const status = error.response ? error.response.status : 500;
      const data = error.response ? error.response.data : { error: error.message };
      setLastTest({
        name: testName,
        status,
        statusText: error.response?.statusText || 'Error',
        time: Math.round(endTime - startTime),
        data,
        isSuccess: false,
      });
    } finally {
      setLoading(false);
    }
  };

  // 1. Test Protected API (GET /api/profile)
  const testProtectedApi = () => {
    runTest('Protected API (GET /api/profile)', () =>
      axios.get(`${API_URL}/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      })
    );
  };

  // 2. Test Users API (GET /api/users) - Requires Manager or Admin
  const testUsersApi = () => {
    runTest('Manager/Users API (GET /api/users)', () =>
      axios.get(`${API_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` },
      })
    );
  };

  // 3. Test Admin API (PUT /api/users/:id/role) - Requires Admin
  const testAdminApi = () => {
    runTest('Admin Only API (PUT /api/users/usr_demo/role)', () =>
      axios.put(
        `${API_URL}/users/usr_demo/role`,
        { role: 'manager' },
        { headers: { Authorization: `Bearer ${token}` } }
      )
    );
  };

  // 4. Test Expired / Invalid Token (Sends bogus JWT token)
  const testExpiredToken = () => {
    // Bogus expired token format
    const bogusToken =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJmYWtlIiwicm9sZSI6InVzZXIiLCJleHAiOjE2MDAwMDAwMDB9.invalid_signature';
    runTest('Expired / Invalid JWT Test (GET /api/profile)', () =>
      axios.get(`${API_URL}/profile`, {
        headers: { Authorization: `Bearer ${bogusToken}` },
      })
    );
  };

  const getStatusBadge = (status) => {
    if (status >= 200 && status < 300) {
      return <span className="status-pill status-200">{status} OK</span>;
    } else if (status === 401) {
      return <span className="status-pill status-401">401 Unauthorized</span>;
    } else if (status === 403) {
      return <span className="status-pill status-403">403 Forbidden</span>;
    } else {
      return <span className="status-pill status-403">{status} Error</span>;
    }
  };

  return (
    <div className="glass-card" style={{ marginTop: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={22} style={{ color: 'var(--primary)' }} />
            Live RBAC Authorization & Security Tester
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Execute real HTTP requests as current user <strong style={{ color: 'white' }}>{user?.email}</strong> (Role: <strong style={{ color: 'white' }}>{user?.role}</strong>) to verify HTTP 200, 401, and 403 enforcement.
          </p>
        </div>
      </div>

      <div className="grid-2" style={{ gap: '1rem', marginBottom: '1.5rem' }}>
        <button
          onClick={testProtectedApi}
          disabled={loading}
          className="btn btn-secondary"
          style={{ justifyContent: 'flex-start', padding: '0.85rem 1rem' }}
        >
          <Play size={16} style={{ color: 'var(--success)' }} />
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>1. Test Protected API</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>GET /api/profile (Expects 200 for all)</div>
          </div>
        </button>

        <button
          onClick={testUsersApi}
          disabled={loading}
          className="btn btn-secondary"
          style={{ justifyContent: 'flex-start', padding: '0.85rem 1rem' }}
        >
          <Play size={16} style={{ color: 'var(--warning)' }} />
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>2. Test Users API</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>GET /api/users (200 Manager/Admin, 403 User)</div>
          </div>
        </button>

        <button
          onClick={testAdminApi}
          disabled={loading}
          className="btn btn-secondary"
          style={{ justifyContent: 'flex-start', padding: '0.85rem 1rem' }}
        >
          <Play size={16} style={{ color: 'var(--role-admin-text)' }} />
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>3. Test Admin API</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PUT /api/users/:id/role (200 Admin, 403 User/Manager)</div>
          </div>
        </button>

        <button
          onClick={testExpiredToken}
          disabled={loading}
          className="btn btn-secondary"
          style={{ justifyContent: 'flex-start', padding: '0.85rem 1rem' }}
        >
          <Play size={16} style={{ color: 'var(--error)' }} />
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>4. Test Expired / Invalid JWT</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Invalid Header (Expects 401 Unauthorized)</div>
          </div>
        </button>
      </div>

      {lastTest && (
        <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'white' }}>{lastTest.name}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{lastTest.time}ms</span>
              {getStatusBadge(lastTest.status)}
            </div>
          </div>

          <div className="code-block">
            {JSON.stringify(lastTest.data, null, 2)}
          </div>
        </div>
      )}
    </div>
  );
};

export default RoleTestPanel;
