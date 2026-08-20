import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import RoleBadge from '../components/RoleBadge';
import {
  UsersRound, Mail, FolderKanban, ListTodo,
  CheckCircle2, Clock, AlertTriangle, Plus, X,
  BarChart3, Target, Calendar, TrendingUp,
} from 'lucide-react';

const TeamPage = () => {
  const { user } = useAuth();
  const [teamMembers, setTeamMembers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);

  // Quick assign modal
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignProjectId, setAssignProjectId] = useState('');
  const [assignUserId, setAssignUserId] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState('medium');
  const [taskDeadline, setTaskDeadline] = useState('');

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [usersRes, projRes, tasksRes] = await Promise.all([
        api.get('/users'),
        api.get('/projects'),
        api.get('/tasks'),
      ]);
      setTeamMembers(usersRes.data.users || []);
      setProjects(projRes.data.projects || []);
      setTasks(tasksRes.data.tasks || []);
    } catch (err) {
      setError(err.message || 'Failed to load team data');
    } finally {
      setLoading(false);
    }
  };

  const employees = teamMembers.filter((u) => u.role === 'user');
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in-progress').length;
  const overdueTasks = tasks.filter((t) => t.deadline && new Date(t.deadline) < new Date() && t.status !== 'completed').length;

  // Employee productivity data
  const getEmployeeData = (empId) => {
    const empTasks = tasks.filter((t) => t.assigned_to === empId);
    const total = empTasks.length;
    const completed = empTasks.filter((t) => t.status === 'completed').length;
    const inProgress = empTasks.filter((t) => t.status === 'in-progress').length;
    const overdue = empTasks.filter((t) => t.deadline && new Date(t.deadline) < new Date() && t.status !== 'completed').length;
    const productivity = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, inProgress, overdue, productivity };
  };

  // Project progress data
  const getProjectProgress = (projectId) => {
    const projTasks = tasks.filter((t) => t.project_id === projectId);
    const total = projTasks.length;
    const completed = projTasks.filter((t) => t.status === 'completed').length;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, progress };
  };

  // Quick assign task
  const handleQuickAssign = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/tasks', {
        title: taskTitle,
        projectId: assignProjectId,
        assignedTo: assignUserId,
        priority: taskPriority,
        deadline: taskDeadline || undefined,
        status: 'todo',
      });
      setSuccess('Task assigned successfully');
      setShowAssignModal(false);
      setTaskTitle('');
      setAssignProjectId('');
      setAssignUserId('');
      setTaskPriority('medium');
      setTaskDeadline('');
      fetchAll();
    } catch (err) {
      setError(err.message || 'Failed to assign task');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ color: 'var(--primary)', fontWeight: 600 }} className="pulse">Loading analytics...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <BarChart3 size={28} style={{ color: 'var(--primary)' }} /> Team Analytics
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Employee productivity, project progress, and deadline tracking
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAssignModal(true)}>
          <Plus size={18} /> Assign Task
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* KPI Cards Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Tasks</span>
            <ListTodo size={18} style={{ color: 'var(--primary)' }} />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white', marginTop: '0.35rem' }}>{totalTasks}</div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Across all projects</div>
        </div>
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Completed</span>
            <CheckCircle2 size={18} style={{ color: 'var(--success)' }} />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--success)', marginTop: '0.35rem' }}>{completedTasks}</div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>{totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}% completion rate</div>
        </div>
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>In Progress</span>
            <Clock size={18} style={{ color: 'var(--accent-cyan)' }} />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--accent-cyan)', marginTop: '0.35rem' }}>{inProgressTasks}</div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Active work items</div>
        </div>
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Overdue</span>
            <AlertTriangle size={18} style={{ color: 'var(--error)' }} />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: overdueTasks > 0 ? 'var(--error)' : 'white', marginTop: '0.35rem' }}>{overdueTasks}</div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Past deadline</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Employee Productivity */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <TrendingUp size={18} style={{ color: 'var(--success)' }} />
            Employee Productivity
          </h3>

          {employees.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1.5rem' }}>No employees in the system.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {employees.map((emp) => {
                const data = getEmployeeData(emp.id);
                return (
                  <div key={emp.id} style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontWeight: 700, fontSize: '0.75rem' }}>
                          {emp.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: 'white', fontSize: '0.85rem' }}>{emp.name}</div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>{data.total} tasks · {data.overdue > 0 ? `${data.overdue} overdue` : 'On track'}</div>
                        </div>
                      </div>
                      <span style={{ fontSize: '0.85rem', fontWeight: 800, color: data.productivity >= 70 ? 'var(--success)' : data.productivity >= 40 ? 'var(--warning)' : 'var(--error)' }}>
                        {data.productivity}%
                      </span>
                    </div>
                    {/* Progress bar */}
                    <div style={{ height: '8px', borderRadius: '4px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${data.productivity}%`,
                        borderRadius: '4px',
                        background: data.productivity >= 70 ? 'linear-gradient(90deg, #10b981, #34d399)' : data.productivity >= 40 ? 'linear-gradient(90deg, #f59e0b, #fbbf24)' : 'linear-gradient(90deg, #ef4444, #f87171)',
                        transition: 'width 0.5s ease',
                      }}></div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.4rem', fontSize: '0.65rem', color: 'var(--text-dim)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><CheckCircle2 size={10} style={{ color: 'var(--success)' }} /> {data.completed} done</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Clock size={10} style={{ color: 'var(--accent-cyan)' }} /> {data.inProgress} active</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Project Progress */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <Target size={18} style={{ color: 'var(--accent-cyan)' }} />
            Project Progress
          </h3>

          {projects.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1.5rem' }}>No projects yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {projects.map((project) => {
                const { total, completed, progress } = getProjectProgress(project.id);
                return (
                  <div
                    key={project.id}
                    style={{ padding: '0.75rem', background: selectedProject === project.id ? 'rgba(6, 182, 212, 0.08)' : 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-sm)', border: `1px solid ${selectedProject === project.id ? 'rgba(6, 182, 212, 0.3)' : 'var(--border-color)'}`, cursor: 'pointer', transition: 'all 0.2s' }}
                    onClick={() => setSelectedProject(selectedProject === project.id ? null : project.id)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <div>
                        <div style={{ fontWeight: 600, color: 'white', fontSize: '0.9rem' }}>{project.name}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>{total} tasks · {completed} completed</div>
                      </div>
                      <span style={{
                        padding: '0.2rem 0.5rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: 700,
                        background: project.status === 'active' ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.05)',
                        color: project.status === 'active' ? 'var(--success)' : 'var(--text-muted)',
                      }}>
                        {project.status}
                      </span>
                    </div>
                    {/* Circular-style progress */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ flex: 1, height: '8px', borderRadius: '4px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${progress}%`, borderRadius: '4px', background: 'linear-gradient(90deg, #06b6d4, #8b5cf6)', transition: 'width 0.5s ease' }}></div>
                      </div>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-cyan)', minWidth: '35px' }}>{progress}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Selected Project Details */}
      {selectedProject && (
        <div className="glass-card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <FolderKanban size={18} style={{ color: 'var(--accent-cyan)' }} />
            {projects.find((p) => p.id === selectedProject)?.name} — Details
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            {projects.find((p) => p.id === selectedProject)?.description || 'No description provided.'}
          </p>

          {/* Tasks in project */}
          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Tasks & Deadlines
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {tasks.filter((t) => t.project_id === selectedProject).length === 0 ? (
              <p style={{ color: 'var(--text-dim)', fontStyle: 'italic', fontSize: '0.85rem' }}>No tasks in this project yet.</p>
            ) : (
              tasks.filter((t) => t.project_id === selectedProject).map((task) => {
                const assignee = teamMembers.find((u) => u.id === task.assigned_to);
                const isOverdue = task.deadline && new Date(task.deadline) < new Date() && task.status !== 'completed';
                return (
                  <div key={task.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.6rem 0.85rem', background: isOverdue ? 'rgba(239, 68, 68, 0.05)' : 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-sm)', border: `1px solid ${isOverdue ? 'rgba(239, 68, 68, 0.2)' : 'var(--border-color)'}` }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontWeight: 600, color: 'white', fontSize: '0.85rem' }}>{task.title}</span>
                        {isOverdue && <AlertTriangle size={13} style={{ color: 'var(--error)' }} />}
                      </div>
                      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.2rem', fontSize: '0.7rem', color: 'var(--text-dim)' }}>
                        {assignee && <span>{assignee.name}</span>}
                        {task.deadline && (
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: isOverdue ? 'var(--error)' : 'var(--text-dim)' }}>
                            <Calendar size={10} /> {new Date(task.deadline).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <span style={{
                      padding: '0.15rem 0.5rem', borderRadius: '9999px', fontSize: '0.65rem', fontWeight: 700,
                      background: task.status === 'completed' ? 'rgba(16,185,129,0.1)' : task.status === 'in-progress' ? 'rgba(6,182,212,0.1)' : 'rgba(255,255,255,0.05)',
                      color: task.status === 'completed' ? 'var(--success)' : task.status === 'in-progress' ? 'var(--accent-cyan)' : 'var(--text-muted)',
                    }}>
                      {task.status}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Quick Assign Task Modal */}
      {showAssignModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, backdropFilter: 'blur(4px)' }} onClick={() => setShowAssignModal(false)}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '460px', margin: '1rem' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white' }}>Assign Task to Employee</h3>
              <button onClick={() => setShowAssignModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleQuickAssign}>
              <div className="form-group">
                <label className="form-label">Task Title</label>
                <input type="text" className="form-input" required value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="What needs to be done?" />
              </div>
              <div className="form-group">
                <label className="form-label">Project</label>
                <select className="form-input" required value={assignProjectId} onChange={(e) => setAssignProjectId(e.target.value)}>
                  <option value="">Select project</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Assign To</label>
                <select className="form-input" required value={assignUserId} onChange={(e) => setAssignUserId(e.target.value)}>
                  <option value="">Select employee</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.name} ({emp.email})</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select className="form-input" value={taskPriority} onChange={(e) => setTaskPriority(e.target.value)}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Deadline</label>
                  <input type="date" className="form-input" value={taskDeadline} onChange={(e) => setTaskDeadline(e.target.value)} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowAssignModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Assign Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamPage;
