const { supabase, isConfigured } = require('../config/supabase');

// In-memory fallback store
const mockNotificationsStore = [];

class NotificationService {
  /**
   * Create a notification for a user
   */
  async createNotification({ userId, type, title, message, referenceId }) {
    const notification = {
      user_id: userId,
      type: type || 'info',
      title,
      message: message || '',
      reference_id: referenceId || null,
      is_read: false,
      created_at: new Date().toISOString(),
    };

    if (isConfigured) {
      const { data, error } = await supabase
        .from('notifications')
        .insert([notification])
        .select('*')
        .single();

      if (error) throw new Error(`Supabase insert error: ${error.message}`);
      return data;
    }

    const id = 'notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
    const created = { id, ...notification };
    mockNotificationsStore.push(created);
    return created;
  }

  /**
   * Get notifications for a user (newest first)
   */
  async getNotifications(userId) {
    if (isConfigured) {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw new Error(`Supabase select error: ${error.message}`);
      return data;
    }

    return mockNotificationsStore
      .filter((n) => n.user_id === userId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 50);
  }

  /**
   * Get unread count for a user
   */
  async getUnreadCount(userId) {
    if (isConfigured) {
      const { count, error } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('is_read', false);

      if (error) throw new Error(`Supabase count error: ${error.message}`);
      return count || 0;
    }

    return mockNotificationsStore.filter((n) => n.user_id === userId && !n.is_read).length;
  }

  /**
   * Mark a notification as read
   */
  async markAsRead(notificationId, userId) {
    if (isConfigured) {
      const { data, error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId)
        .eq('user_id', userId)
        .select('*')
        .single();

      if (error) throw new Error(`Supabase update error: ${error.message}`);
      return data;
    }

    const index = mockNotificationsStore.findIndex(
      (n) => n.id === notificationId && n.user_id === userId
    );
    if (index === -1) throw new Error('Notification not found');
    mockNotificationsStore[index].is_read = true;
    return mockNotificationsStore[index];
  }

  /**
   * Mark all notifications as read for a user
   */
  async markAllAsRead(userId) {
    if (isConfigured) {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', userId)
        .eq('is_read', false);

      if (error) throw new Error(`Supabase update error: ${error.message}`);
      return true;
    }

    mockNotificationsStore.forEach((n) => {
      if (n.user_id === userId) n.is_read = true;
    });
    return true;
  }
}

module.exports = new NotificationService();
