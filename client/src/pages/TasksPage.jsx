import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import RoleBadge from '../components/RoleBadge';
import {
  ListTodo,
  Plus,
  Trash2,
  Edit3,
  X,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  Filter,
  ArrowUp,
  ArrowRight,
  Minus,
  ChevronDown,
} from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do', color: 'var(--text-muted)' },
  { value: 'in-progress', label: 'In Progress', color: 'var(--accent-cyan)' },
  { value: 'review', label: 'Review', color: 'var(--accent-purple)' },
  { value: 'completed', label: 'Completed', color: 'var(--success)' },
];

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low', icon: Minus, color: 'var(--text-muted)' },
  { value: 'medium', label: 'Medium', icon: ArrowRight, color: 'var(--accent-cyan)' },
  { value: 'high', label: 'High', icon: ArrowUp, color: 'var(--warning)' },
  { value: 'urgent', label: 'Urgent', icon: AlertTriangle, color: 'var(--error)' },
];

const TasksPage = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterProject, setFilterProject] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    projectId: '',
    assignedTo: '',
  });

  const canCreate = user?.role === 'manager' || user?.role === 'admin';
  const canDelete = user?.role === 'manager' || user?.role === 'admin';

  const fetchTasks = async () => {
    setLoading(true);
    setError('');
    try {
      let url = '/tasks';
      if (filterProject) url += `?projectId=${filterProject}`;
      const res = await api.get(url);
      setTasks(res.data.tasks || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await api.get('/tasks/stats');
      setStats(res.data.stats || null);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data.projects || []);
    } catch (err) {
      console.error('Failed to fetch projects:', err);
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
    fetchTasks();
    fetchStats();
    fetchProjects();
    if (canCreate) fetchUsers();
  }, [filterProject]);

  // Create or Update task
  const handleSaveTask = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editingTask) {
        // For update, employees can only change status
        const updateData = canCreate ? formData : { status: formData.status };
        await api.put(`/tasks/${editingTask.id}`, updateData);
        setSuccess('Task updated successfully');
      } else {
        await api.post('/tasks', formData);
        setSuccess('Task created successfully');
      }
      setShowModal(false);
      setEditingTask(null);
      setFormData({ title: '', description: '', status: 'todo', priority: 'medium', projectId: '', assignedTo: '' });
      fetchTasks();
      fetchStats();
    } catch (err) {
      setError(err.message || 'Failed to save task');
    }
  };

  // Quick status update
  const handleQuickStatus = async (taskId, newStatus) => {
    setError('');
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      fetchTasks();
      fetchStats();
    } catch (err) {
      setError(err.message || 'Failed to update task status');
    }
  };

  // Delete task
  const handleDelete = async (taskId, title) => {
    if (!window.confirm(`Are you sure you want to delete task "${title}"?`)) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`/tasks/${taskId}`);
      setSuccess('Task deleted successfully');
      fetchTasks();
      fetchStats();
    } catch (err) {
      setError(err.message || 'Failed to delete task');
    }
  };

  // Open edit modal
  const openEditModal = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      projectId: task.project_id || '',
      assignedTo: task.assigned_to || '',
    });
    setShowModal(true);
  };

  // Open create modal
  const openCreateModal = () => {
    setEditingTask(null);
    setFormData({ title: '', description: '', status: 'todo', priority: 'medium', projectId: '', assignedTo: '' });
    setShowModal(true);
  };

  // Filter tasks
  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      t.title?.toLowerCase().includes(search.toLowerCase()) ||
      t.description?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !filterStatus || t.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusInfo = (status) => STATUS_OPTIONS.find((s) => s.value === status) || STATUS_OPTIONS[0];
  const getPriorityInfo = (priority) => PRIORITY_OPTIONS.find((p) => p.value === priority) || PRIORITY_OPTIONS[1];

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <ListTodo size={28} style={{ color: 'var(--accent-purple)' }} /> Tasks
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            {canCreate ? 'Create, assign, and manage tasks across projects' : 'View and update tasks assigned to you'}
          </p>
        </div>
        {canCreate && (
          <button className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={18} /> New Task
          </button>
        )}
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Tasks</span>
              <ListTodo size={18} style={{ color: 'var(--primary)' }} />
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white', marginTop: '0.25rem' }}>{stats.total}</div>
          </div>
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>In Progress</span>
              <Clock size={18} style={{ color: 'var(--accent-cyan)' }} />
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white', marginTop: '0.25rem' }}>{stats.inProgress}</div>
          </div>
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Completed</span>
              <CheckCircle2 size={18} style={{ color: 'var(--success)' }} />
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white', marginTop: '0.25rem' }}>{stats.completed}</div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '2.5rem' }}
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Search size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        </div>
        <select
          className="form-input"
          style={{ width: 'auto', minWidth: '140px' }}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">All Status</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <select
          className="form-input"
          style={{ width: 'auto', minWidth: '160px' }}
          value={filterProject}
          onChange={(e) => setFilterProject(e.target.value)}
        >
          <option value="">All Projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Tasks Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading tasks...</div>
      ) : filteredTasks.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
          <ListTodo size={48} style={{ color: 'var(--text-dim)', marginBottom: '1rem' }} />
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
            {canCreate ? 'No tasks yet. Create your first task!' : 'No tasks assigned to you yet.'}
          </p>
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '1rem' }}>
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Status</th>
                  <th>Priority</th>
                  {canCreate && <th>Assigned To</th>}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((task) => {
                  const statusInfo = getStatusInfo(task.status);
                  const priorityInfo = getPriorityInfo(task.priority);
                  const PriorityIcon = priorityInfo.icon;
                  return (
                    <tr key={task.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: 'white', fontSize: '0.9rem' }}>{task.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                          {task.description ? (task.description.length > 80 ? task.description.slice(0, 80) + '...' : task.description) : 'No description'}
                        </div>
                      </td>
                      <td>
                        <select
                          className="form-input"
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', width: 'auto' }}
                          value={task.status}
                          onChange={(e) => handleQuickStatus(task.id, e.target.value)}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
                          padding: '0.15rem 0.5rem', borderRadius: '9999px', fontSize: '0.7rem',
                          fontWeight: 700, textTransform: 'uppercase',
                          background: `${priorityInfo.color}15`, color: priorityInfo.color,
                          border: `1px solid ${priorityInfo.color}33`,
                        }}>
                          <PriorityIcon size={12} /> {priorityInfo.label}
                        </span>
                      </td>
                      {canCreate && (
                        <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {task.assigned_to ? task.assigned_to.slice(0, 8) + '...' : 'Unassigned'}
                        </td>
                      )}
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="btn btn-secondary" style={{ padding: '0.3rem 0.5rem' }} onClick={() => openEditModal(task)} title="Edit task">
                            <Edit3 size={14} />
                          </button>
                          {canDelete && (
                            <button className="btn btn-danger" style={{ padding: '0.3rem 0.5rem' }} onClick={() => handleDelete(task.id, task.title)} title="Delete task">
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create/Edit Task Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, backdropFilter: 'blur(4px)' }} onClick={() => setShowModal(false)}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '520px', margin: '1rem' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'white' }}>
                {editingTask ? 'Edit Task' : 'Create New Task'}
              </h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveTask}>
              <div className="form-group">
                <label className="form-label">Task Title</label>
                <input type="text" className="form-input" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="Enter task title" />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-input" rows={3} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Enter task description" style={{ resize: 'vertical' }} />
              </div>
              {canCreate && (
                <div className="form-group">
                  <label className="form-label">Project</label>
                  <select className="form-input" required value={formData.projectId} onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}>
                    <option value="">Select a project</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-input" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select className="form-input" value={formData.priority} onChange={(e) => setFormData({ ...formData, priority: e.target.value })}>
                    {PRIORITY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              {canCreate && (
                <div className="form-group">
                  <label className="form-label">Assign To</label>
                  <select className="form-input" value={formData.assignedTo} onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}>
                    <option value="">Unassigned</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                    ))}
                  </select>
                </div>
              )}
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  {editingTask ? 'Update Task' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TasksPage;
