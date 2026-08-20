import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import RoleBadge from '../components/RoleBadge';
import {
  FolderKanban,
  Plus,
  Users,
  Trash2,
  Edit3,
  X,
  CheckCircle2,
  Clock,
  Pause,
  XCircle,
  Search,
  ChevronRight,
  UserPlus,
  UserMinus,
} from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active', icon: CheckCircle2, color: 'var(--success)' },
  { value: 'completed', label: 'Completed', icon: CheckCircle2, color: 'var(--accent-cyan)' },
  { value: 'on-hold', label: 'On Hold', icon: Pause, color: 'var(--warning)' },
  { value: 'cancelled', label: 'Cancelled', icon: XCircle, color: 'var(--error)' },
];

const ProjectsPage = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Create/Edit modal state
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', status: 'active' });

  // Members modal state
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectMembers, setProjectMembers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');

  const canCreate = user?.role === 'manager' || user?.role === 'admin';
  const canDelete = user?.role === 'admin';

  const fetchProjects = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/projects');
      setProjects(res.data.projects || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data.users || []);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    }
  };

  useEffect(() => {
    fetchProjects();
    if (canCreate) fetchUsers();
  }, []);

  // Create or Update project
  const handleSaveProject = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editingProject) {
        await api.put(`/projects/${editingProject.id}`, formData);
        setSuccess('Project updated successfully');
      } else {
        await api.post('/projects', formData);
        setSuccess('Project created successfully');
      }
      setShowModal(false);
      setEditingProject(null);
      setFormData({ name: '', description: '', status: 'active' });
      fetchProjects();
    } catch (err) {
      setError(err.message || 'Failed to save project');
    }
  };

  // Delete project
  const handleDelete = async (projectId, name) => {
    if (!window.confirm(`Are you sure you want to delete project "${name}"?`)) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`/projects/${projectId}`);
      setSuccess('Project deleted successfully');
      fetchProjects();
    } catch (err) {
      setError(err.message || 'Failed to delete project');
    }
  };

  // Open edit modal
  const openEditModal = (project) => {
    setEditingProject(project);
    setFormData({ name: project.name, description: project.description || '', status: project.status });
    setShowModal(true);
  };

  // Open create modal
  const openCreateModal = () => {
    setEditingProject(null);
    setFormData({ name: '', description: '', status: 'active' });
    setShowModal(true);
  };

  // Members management
  const openMembersModal = async (project) => {
    setSelectedProject(project);
    setShowMembersModal(true);
    try {
      const res = await api.get(`/projects/${project.id}/members`);
      setProjectMembers(res.data.members || []);
    } catch (err) {
      console.error('Failed to fetch members:', err);
    }
  };

  const handleAddMember = async () => {
    if (!selectedUserId || !selectedProject) return;
    setError('');
    try {
      await api.post(`/projects/${selectedProject.id}/members`, { userId: selectedUserId });
      setSelectedUserId('');
      const res = await api.get(`/projects/${selectedProject.id}/members`);
      setProjectMembers(res.data.members || []);
      setSuccess('Member added to project');
    } catch (err) {
      setError(err.message || 'Failed to add member');
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!selectedProject) return;
    setError('');
    try {
      await api.delete(`/projects/${selectedProject.id}/members/${userId}`);
      const res = await api.get(`/projects/${selectedProject.id}/members`);
      setProjectMembers(res.data.members || []);
      setSuccess('Member removed from project');
    } catch (err) {
      setError(err.message || 'Failed to remove member');
    }
  };

  const filteredProjects = projects.filter(
    (p) =>
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase()) ||
      p.status?.toLowerCase().includes(search.toLowerCase())
  );

  const getStatusInfo = (status) => STATUS_OPTIONS.find((s) => s.value === status) || STATUS_OPTIONS[0];

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <FolderKanban size={28} style={{ color: 'var(--accent-cyan)' }} /> Projects
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            {canCreate ? 'Create and manage projects, assign team members' : 'View projects you are assigned to'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ position: 'relative', minWidth: '220px' }}>
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '2.5rem', paddingRight: '1rem' }}
              placeholder="Search projects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Search size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          </div>
          {canCreate && (
            <button className="btn btn-primary" onClick={openCreateModal}>
              <Plus size={18} /> New Project
            </button>
          )}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Project Cards Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading projects...</div>
      ) : filteredProjects.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
          <FolderKanban size={48} style={{ color: 'var(--text-dim)', marginBottom: '1rem' }} />
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
            {canCreate ? 'No projects yet. Create your first project!' : 'You are not assigned to any projects yet.'}
          </p>
        </div>
      ) : (
        <div className="grid-2">
          {filteredProjects.map((project) => {
            const statusInfo = getStatusInfo(project.status);
            const StatusIcon = statusInfo.icon;
            return (
              <div className="glass-card" key={project.id} style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white', marginBottom: '0.35rem' }}>
                      {project.name}
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                      {project.description || 'No description'}
                    </p>
                  </div>
                  <span
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                      padding: '0.2rem 0.6rem', borderRadius: '9999px', fontSize: '0.7rem',
                      fontWeight: 700, textTransform: 'uppercase', whiteSpace: 'nowrap',
                      background: 'rgba(255,255,255,0.05)', border: `1px solid ${statusInfo.color}33`,
                      color: statusInfo.color,
                    }}
                  >
                    <StatusIcon size={12} /> {statusInfo.label}
                  </span>
                </div>

                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '1rem' }}>
                  Created {project.created_at ? new Date(project.created_at).toLocaleDateString() : 'N/A'}
                </div>

                <div style={{ marginTop: 'auto', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button className="btn btn-secondary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }} onClick={() => openMembersModal(project)}>
                    <Users size={14} /> Team
                  </button>
                  {canCreate && (
                    <button className="btn btn-secondary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }} onClick={() => openEditModal(project)}>
                      <Edit3 size={14} /> Edit
                    </button>
                  )}
                  {canDelete && (
                    <button className="btn btn-danger" style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }} onClick={() => handleDelete(project.id, project.name)}>
                      <Trash2 size={14} /> Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Project Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, backdropFilter: 'blur(4px)' }} onClick={() => setShowModal(false)}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '480px', margin: '1rem' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'white' }}>
                {editingProject ? 'Edit Project' : 'Create New Project'}
              </h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveProject}>
              <div className="form-group">
                <label className="form-label">Project Name</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter project name"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Enter project description"
                  style={{ resize: 'vertical' }}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  className="form-input"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  {editingProject ? 'Update Project' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Members Modal */}
      {showMembersModal && selectedProject && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, backdropFilter: 'blur(4px)' }} onClick={() => setShowMembersModal(false)}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '520px', margin: '1rem' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'white' }}>
                Team — {selectedProject.name}
              </h3>
              <button onClick={() => setShowMembersModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            {/* Add member section */}
            {canCreate && (
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <select
                  className="form-input"
                  style={{ flex: 1 }}
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                >
                  <option value="">Select a user to add...</option>
                  {users
                    .filter((u) => !projectMembers.some((m) => m.user_id === u.id))
                    .map((u) => (
                      <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                    ))}
                </select>
                <button className="btn btn-primary" onClick={handleAddMember} disabled={!selectedUserId} style={{ padding: '0.5rem 0.75rem' }}>
                  <UserPlus size={16} />
                </button>
              </div>
            )}

            {/* Members list */}
            {projectMembers.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1.5rem' }}>No members in this project</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {projectMembers.map((m) => (
                  <div key={m.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.65rem 0.85rem', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)' }}>
                    <div>
                      <div style={{ fontWeight: 600, color: 'white', fontSize: '0.9rem' }}>{m.users?.name || 'Unknown'}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{m.users?.email || ''}</div>
                    </div>
                    {canCreate && (
                      <button
                        className="btn btn-danger"
                        style={{ padding: '0.3rem 0.5rem' }}
                        onClick={() => handleRemoveMember(m.user_id)}
                        title="Remove member"
                      >
                        <UserMinus size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectsPage;
