import React, { useState, useEffect } from 'react';
import api from '../services/api';
import RoleBadge from '../components/RoleBadge';
import {
  Lock, Shield, Crown, Users, ShieldAlert, FolderKanban,
  UserPlus, ChevronDown, ChevronRight, Calendar, Mail,
  BarChart3, Activity,
} from 'lucide-react';

const AdminPage = () => {
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [expandedProject, setExpandedProject] = useState(null);
  const [assignModal, setAssignModal] = useState(null); // projectId when open

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, projectsRes] = await Promise.all([
        api.get('/users'),
        api.get('/projects/overview'),
      ]);
      setUsers(usersRes.data.users || []);
      setProjects(projectsRes.data.projects || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const managers = users.filter((u) => u.role === 'manager');
  const employees = users.filter((u) => u.role === 'user');
  const admins = users.filter((u) => u.role === 'admin');

  const handleAssignManager = async (projectId, managerId) => {
    setError('');
    setSuccess('');
    try {
      await api.put(`/projects/${projectId}/assign-manager`, { managerId });
      setSuccess('Manager assigned to project successfully');
      setAssignModal(null);
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to assign manager');
    }
  };

  const getManagerForProject = (project) => {
    if (!project.creator) return null;
    return project.creator;
  };

  const getTeamForProject = (project) => {
    if (!project.members) return [];
    return project.members.map((m) => m.users).filter(Boolean);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ color: 'var(--primary)', fontWeight: 600 }} className="pulse">Loading admin panel...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <div style={{ padding: '0.5rem', borderRadius: '12px', background: 'rgba(236, 72, 153, 0.15)', color: 'var(--role-admin-text)' }}>
            <Lock size={24} />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white' }}>
            Admin Panel
          </h1>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Manage projects, assign managers, and oversee team structure across the organization.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Organization Stats */}
      <div className="grid-3" style={{ marginBottom: '2rem' }}>
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Users</span>
            <Users size={20} style={{ color: 'var(--primary)' }} />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'white', marginTop: '0.5rem' }}>{users.length}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.25rem' }}>
            {admins.length} admin · {managers.length} managers · {employees.length} employees
          </div>
        </div>

        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Active Projects</span>
            <FolderKanban size={20} style={{ color: 'var(--accent-cyan)' }} />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'white', marginTop: '0.5rem' }}>
            {projects.filter((p) => p.status === 'active').length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.25rem' }}>
            {projects.length} total projects
          </div>
        </div>

        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Managers Active</span>
            <ShieldAlert size={20} style={{ color: 'var(--role-manager-text)' }} />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'white', marginTop: '0.5rem' }}>{managers.length}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.25rem' }}>
            {projects.filter((p) => p.creator).length} projects with assigned leads
          </div>
        </div>
      </div>

      {/* Project-Manager Assignment Section */}
      <div className="glass-card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <FolderKanban size={20} style={{ color: 'var(--accent-cyan)' }} />
          Project — Manager Assignment
        </h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
          Assign a manager to lead each project. The manager will be responsible for task assignment and team coordination.
        </p>

        {projects.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No projects created yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {projects.map((project) => {
              const manager = getManagerForProject(project);
              const team = getTeamForProject(project);
              const isExpanded = expandedProject === project.id;

              return (
                <div key={project.id} style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                  {/* Project Row */}
                  <div
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '1rem 1.25rem', cursor: 'pointer',
                      background: isExpanded ? 'rgba(99, 102, 241, 0.05)' : 'rgba(255,255,255,0.02)',
                    }}
                    onClick={() => setExpandedProject(isExpanded ? null : project.id)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
                      {isExpanded ? <ChevronDown size={16} style={{ color: 'var(--text-muted)' }} /> : <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />}
                      <div>
                        <div style={{ fontWeight: 700, color: 'white', fontSize: '0.95rem' }}>{project.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.15rem' }}>
                          {project.status} · {team.length} member{team.length !== 1 ? 's' : ''}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      {/* Current Manager Badge */}
                      {manager ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.75rem', borderRadius: '9999px', background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.3)' }}>
                          <ShieldAlert size={14} style={{ color: 'var(--role-manager-text)' }} />
                          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--role-manager-text)' }}>{manager.name}</span>
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', fontStyle: 'italic' }}>No manager assigned</span>
                      )}

                      {/* Assign Button */}
                      <button
                        className="btn btn-primary"
                        style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                        onClick={(e) => { e.stopPropagation(); setAssignModal(project.id); }}
                      >
                        <UserPlus size={14} /> Assign
                      </button>
                    </div>
                  </div>

                  {/* Expanded Team Details */}
                  {isExpanded && (
                    <div style={{ padding: '0.75rem 1.25rem 1.25rem', borderTop: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.15)' }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Team Members
                      </div>
                      {team.length === 0 ? (
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', fontStyle: 'italic' }}>No team members assigned yet.</p>
                      ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.5rem' }}>
                          {team.map((member) => (
                            <div key={member.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)' }}>
                              <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 600, color: 'white', fontSize: '0.85rem' }}>{member.name}</div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{member.email}</div>
                              </div>
                              <RoleBadge role={member.role} />
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Project Details */}
                      <div style={{ marginTop: '1rem', display: 'flex', gap: '1.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Calendar size={13} /> Created {project.created_at ? new Date(project.created_at).toLocaleDateString() : 'N/A'}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Activity size={13} /> Status: {project.status}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Managers Overview Section */}
      <div className="glass-card">
        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <Crown size={20} style={{ color: 'var(--warning)' }} />
          Managers & Their Projects
        </h3>

        {managers.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No managers in the system yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {managers.map((mgr) => {
              const mgrProjects = projects.filter((p) => p.created_by === mgr.id);
              return (
                <div key={mgr.id} style={{ padding: '1rem 1.25rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(168, 85, 247, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--role-manager-text)', fontWeight: 700, fontSize: '0.85rem' }}>
                        {mgr.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: 'white', fontSize: '0.95rem' }}>{mgr.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Mail size={11} /> {mgr.email}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <RoleBadge role="manager" />
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                        {mgrProjects.length} project{mgrProjects.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>

                  {mgrProjects.length > 0 ? (
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {mgrProjects.map((p) => (
                        <span key={p.id} style={{
                          padding: '0.25rem 0.65rem', borderRadius: '9999px', fontSize: '0.75rem',
                          fontWeight: 600, background: 'rgba(6, 182, 212, 0.1)', color: 'var(--accent-cyan)',
                          border: '1px solid rgba(6, 182, 212, 0.25)',
                        }}>
                          {p.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', fontStyle: 'italic' }}>No projects assigned</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Assign Manager Modal */}
      {assignModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, backdropFilter: 'blur(4px)' }} onClick={() => setAssignModal(null)}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '420px', margin: '1rem' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white', marginBottom: '0.5rem' }}>
              Assign Manager
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Select a manager to lead project: <strong style={{ color: 'white' }}>{projects.find((p) => p.id === assignModal)?.name}</strong>
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {managers.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>No managers available. Promote a user to manager first.</p>
              ) : (
                managers.map((mgr) => (
                  <button
                    key={mgr.id}
                    className="btn btn-secondary"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.75rem 1rem', justifyContent: 'flex-start', width: '100%' }}
                    onClick={() => handleAssignManager(assignModal, mgr.id)}
                  >
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(168, 85, 247, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--role-manager-text)', fontWeight: 700, fontSize: '0.8rem' }}>
                      {mgr.name.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontWeight: 600, color: 'white', fontSize: '0.9rem' }}>{mgr.name}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{mgr.email}</div>
                    </div>
                  </button>
                ))
              )}
            </div>

            <button className="btn btn-secondary" style={{ width: '100%', marginTop: '1rem' }} onClick={() => setAssignModal(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
