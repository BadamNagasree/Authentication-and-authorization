const { supabase, isConfigured } = require('../config/supabase');

// In-memory fallback store
const mockTasksStore = [];

class TaskService {
  /**
   * Create a new task
   */
  async createTask({ projectId, title, description, status, priority, assignedTo, assignedBy, deadline }) {
    const now = new Date().toISOString();

    if (isConfigured) {
      const { data, error } = await supabase
        .from('tasks')
        .insert([{
          project_id: projectId,
          title,
          description: description || '',
          status: status || 'todo',
          priority: priority || 'medium',
          assigned_to: assignedTo || null,
          assigned_by: assignedBy,
          deadline: deadline || null,
        }])
        .select('*')
        .single();

      if (error) throw new Error(`Supabase insert error: ${error.message}`);
      return data;
    }

    const task = {
      id: 'task_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      project_id: projectId,
      title,
      description: description || '',
      status: status || 'todo',
      priority: priority || 'medium',
      assigned_to: assignedTo || null,
      assigned_by: assignedBy,
      deadline: deadline || null,
      created_at: now,
      updated_at: now,
    };
    mockTasksStore.push(task);
    return task;
  }

  /**
   * Get tasks with role-based filtering
   * Employee: only tasks assigned to them
   * Manager/Admin: all tasks (optionally filtered by project)
   */
  async getTasks(userId, role, projectId = null) {
    if (isConfigured) {
      let query = supabase.from('tasks').select('*');

      if (projectId) {
        query = query.eq('project_id', projectId);
      }

      if (role === 'user') {
        // Employee: only their assigned tasks
        query = query.eq('assigned_to', userId);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw new Error(`Supabase select error: ${error.message}`);
      return data;
    }

    // In-memory fallback
    let tasks = [...mockTasksStore];

    if (projectId) {
      tasks = tasks.filter((t) => t.project_id === projectId);
    }

    if (role === 'user') {
      tasks = tasks.filter((t) => t.assigned_to === userId);
    }

    return tasks.reverse();
  }

  /**
   * Get single task by ID
   */
  async getTaskById(taskId) {
    if (isConfigured) {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('id', taskId)
        .single();

      if (error) throw new Error(`Supabase query error: ${error.message}`);
      return data;
    }

    return mockTasksStore.find((t) => t.id === taskId) || null;
  }

  /**
   * Update a task
   * Employee can only update status of their own tasks
   * Manager/Admin can update all fields
   */
  async updateTask(taskId, updates, userId, role) {
    const task = await this.getTaskById(taskId);
    if (!task) throw new Error('Task not found');

    // Employee can only update their own tasks' status
    if (role === 'user') {
      if (task.assigned_to !== userId) {
        throw new Error('You can only update tasks assigned to you');
      }
      // Employee can only change status
      const allowedUpdates = { status: updates.status };
      if (!updates.status) {
        throw new Error('Employees can only update task status');
      }
      const cleanUpdates = {
        status: updates.status,
        updated_at: new Date().toISOString(),
      };

      if (isConfigured) {
        const { data, error } = await supabase
          .from('tasks')
          .update(cleanUpdates)
          .eq('id', taskId)
          .select('*')
          .single();

        if (error) throw new Error(`Supabase update error: ${error.message}`);
        return data;
      }

      const index = mockTasksStore.findIndex((t) => t.id === taskId);
      mockTasksStore[index] = { ...mockTasksStore[index], ...cleanUpdates };
      return mockTasksStore[index];
    }

    // Manager/Admin can update all fields
    const cleanUpdates = {
      ...(updates.title && { title: updates.title }),
      ...(updates.description !== undefined && { description: updates.description }),
      ...(updates.status && { status: updates.status }),
      ...(updates.priority && { priority: updates.priority }),
      ...(updates.assigned_to !== undefined && { assigned_to: updates.assigned_to }),
      ...(updates.deadline !== undefined && { deadline: updates.deadline }),
      updated_at: new Date().toISOString(),
    };

    if (isConfigured) {
      const { data, error } = await supabase
        .from('tasks')
        .update(cleanUpdates)
        .eq('id', taskId)
        .select('*')
        .single();

      if (error) throw new Error(`Supabase update error: ${error.message}`);
      return data;
    }

    const index = mockTasksStore.findIndex((t) => t.id === taskId);
    mockTasksStore[index] = { ...mockTasksStore[index], ...cleanUpdates };
    return mockTasksStore[index];
  }

  /**
   * Delete a task (Manager/Admin only)
   */
  async deleteTask(taskId) {
    if (isConfigured) {
      const { data, error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId)
        .select('id, title')
        .single();

      if (error) throw new Error(`Supabase delete error: ${error.message}`);
      return data;
    }

    const index = mockTasksStore.findIndex((t) => t.id === taskId);
    if (index === -1) throw new Error('Task not found');
    const deleted = mockTasksStore.splice(index, 1)[0];
    return { id: deleted.id, title: deleted.title };
  }

  /**
   * Get task statistics for a user
   */
  async getTaskStats(userId, role) {
    if (isConfigured) {
      let query = supabase.from('tasks').select('status, priority');

      if (role === 'user') {
        query = query.eq('assigned_to', userId);
      }

      const { data, error } = await query;
      if (error) throw new Error(`Supabase query error: ${error.message}`);

      return this._calculateStats(data);
    }

    let tasks = [...mockTasksStore];
    if (role === 'user') {
      tasks = tasks.filter((t) => t.assigned_to === userId);
    }
    return this._calculateStats(tasks);
  }

  /**
   * Calculate task statistics from task array
   */
  _calculateStats(tasks) {
    return {
      total: tasks.length,
      todo: tasks.filter((t) => t.status === 'todo').length,
      inProgress: tasks.filter((t) => t.status === 'in-progress').length,
      review: tasks.filter((t) => t.status === 'review').length,
      completed: tasks.filter((t) => t.status === 'completed').length,
      urgent: tasks.filter((t) => t.priority === 'urgent').length,
      high: tasks.filter((t) => t.priority === 'high').length,
      medium: tasks.filter((t) => t.priority === 'medium').length,
      low: tasks.filter((t) => t.priority === 'low').length,
    };
  }
}

module.exports = new TaskService();
