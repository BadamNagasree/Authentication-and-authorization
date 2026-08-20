import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import RoleBadge from '../components/RoleBadge';
import {
  Clock, FolderKanban, ListTodo, Users,
} from 'lucide-react';

const DashboardPage = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [taskStats, setTaskStats] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projRes, statsRes] = await Promise.all([
          api.get('/projects'),
          api.get('/tasks/stats'),
        ]);
        setProjects(projRes.data.projects || []);
        setTaskStats(statsRes.data.stats || null);
      } catch (err) {
        console.error('Dashboard data fetch error:', err);
      }
    };
    fetchData();
  }, []);

  const canCreate = user?.role === 'manager' || user?.role === 'admin';

  return (
    <div>
      {/* Welcome Banner */}
      <div className="glass-card" style={{ marginBottom: '2rem', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.12), rgba(168, 85, 247, 0.12))' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white' }}>Welcome, {user?.name}!</h1>
              <RoleBadge role={user?.role} />
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Here's an overview of your workspace activity.
            </p>
          </div>
          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '0.75rem 1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Clock size={14} /> Session Active
            </div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#34d399', marginTop: '0.2rem' }}>
              Logged in as {user?.role}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid-3" style={{ marginBottom: '2rem' }}>
        <Link to="/projects" style={{ textDecoration: 'none' }}>
          <div className="glass-card" style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(6, 182, 212, 0.15)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = ''; }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                {canCreate ? 'Projects' : 'My Projects'}
              </span>
              <FolderKanban size={20} style={{ color: 'var(--accent-cyan)' }} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'white', marginTop: '0.5rem' }}>{projects.length}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.25rem' }}>
              {projects.filter((p) => p.status === 'active').length} active
            </div>
          </div>
        </Link>

        <Link to="/tasks" style={{ textDecoration: 'none' }}>
          <div className="glass-card" style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(168, 85, 247, 0.15)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = ''; }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                {canCreate ? 'Tasks' : 'My Tasks'}
              </span>
              <ListTodo size={20} style={{ color: 'var(--accent-purple)' }} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'white', marginTop: '0.5rem' }}>{taskStats?.total || 0}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.25rem' }}>
              {taskStats?.inProgress || 0} in progress · {taskStats?.completed || 0} done
            </div>
          </div>
        </Link>

        {canCreate && (
          <Link to="/team" style={{ textDecoration: 'none' }}>
            <div className="glass-card" style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(245, 158, 11, 0.15)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = ''; }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Team Members</span>
                <Users size={20} style={{ color: 'var(--warning)' }} />
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'white', marginTop: '0.5rem' }}>—</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.25rem' }}>
                View & manage team
              </div>
            </div>
          </Link>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
