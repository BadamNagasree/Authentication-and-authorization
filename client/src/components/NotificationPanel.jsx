import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
  Bell, BellRing, CheckCheck, FolderKanban, ListTodo,
  Calendar, Info, X,
} from 'lucide-react';

const NotificationPanel = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'task_assigned': return <ListTodo size={16} style={{ color: 'var(--accent-purple)' }} />;
      case 'project_assigned': return <FolderKanban size={16} style={{ color: 'var(--accent-cyan)' }} />;
      case 'deadline_reminder': return <Calendar size={16} style={{ color: 'var(--error)' }} />;
      default: return <Info size={16} style={{ color: 'var(--primary)' }} />;
    }
  };

  const getTimeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div style={{ position: 'relative' }}>
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'relative', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)',
          borderRadius: '12px', padding: '0.5rem 0.75rem', cursor: 'pointer', display: 'flex',
          alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', transition: 'all 0.2s',
        }}
        title="Notifications"
      >
        {unreadCount > 0 ? <BellRing size={18} style={{ color: 'var(--warning)' }} /> : <Bell size={18} />}
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute', top: '-4px', right: '-4px',
            background: 'var(--error)', color: 'white', fontSize: '0.6rem',
            fontWeight: 800, borderRadius: '50%', width: '18px', height: '18px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div style={{
          position: 'absolute', top: '100%', right: 0, marginTop: '0.5rem',
          width: '380px', maxHeight: '450px', overflowY: 'auto',
          background: 'var(--card-bg, #1a1f2e)', border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)', boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          zIndex: 300,
        }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem 1rem', borderBottom: '1px solid var(--border-color)' }}>
            <span style={{ fontWeight: 700, color: 'white', fontSize: '0.95rem' }}>Notifications</span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {unreadCount > 0 && (
                <button onClick={handleMarkAllRead} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <CheckCheck size={14} /> Mark all read
                </button>
              )}
              <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          {notifications.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              <Bell size={32} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
              <p>No notifications yet</p>
            </div>
          ) : (
            <div>
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  style={{
                    display: 'flex', gap: '0.75rem', padding: '0.85rem 1rem',
                    borderBottom: '1px solid var(--border-color)',
                    background: notif.is_read ? 'transparent' : 'rgba(99, 102, 241, 0.05)',
                    cursor: 'pointer', transition: 'background 0.2s',
                  }}
                  onClick={() => !notif.is_read && handleMarkAsRead(notif.id)}
                >
                  <div style={{ marginTop: '0.1rem' }}>
                    {getIcon(notif.type)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: notif.is_read ? 500 : 700, color: 'white', fontSize: '0.85rem', marginBottom: '0.2rem' }}>
                      {notif.title}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                      {notif.message}
                    </div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', marginTop: '0.3rem' }}>
                      {getTimeAgo(notif.created_at)}
                    </div>
                  </div>
                  {!notif.is_read && (
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)', marginTop: '0.3rem', flexShrink: 0 }}></div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationPanel;
