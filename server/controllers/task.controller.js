const taskService = require('../services/task.service');
const projectService = require('../services/project.service');
const notificationService = require('../services/notification.service');

/**
 * Create a new task
 * POST /api/tasks
 * Manager & Admin only
 */
const createTask = async (req, res) => {
  try {
    const { projectId, title, description, status, priority, assignedTo, deadline } = req.body;

    if (!projectId || !title) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Project ID and task title are required',
      });
    }

    // Verify project exists
    const project = await projectService.getProjectById(projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Project not found',
      });
    }

    // Managers can only create tasks in projects they created
    if (req.user.role === 'manager' && project.created_by !== req.user.userId) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: 'Managers can only create tasks in projects they created',
      });
    }

    // If assigned to someone, verify they are a project member
    if (assignedTo) {
      const isMember = await projectService.isProjectMember(projectId, assignedTo);
      if (!isMember) {
        // Auto-add as member if manager/admin assigns
        await projectService.addProjectMember(projectId, assignedTo, req.user.userId);
      }
    }

    const task = await taskService.createTask({
      projectId,
      title,
      description,
      status,
      priority,
      assignedTo,
      assignedBy: req.user.userId,
      deadline,
    });

    // Send notification to assigned user
    if (assignedTo) {
      try {
        await notificationService.createNotification({
          userId: assignedTo,
          type: 'task_assigned',
          title: 'New Task Assigned',
          message: `You have been assigned "${title}" in project "${project.name}" by ${req.user.name}. Priority: ${priority || 'medium'}${deadline ? '. Deadline: ' + new Date(deadline).toLocaleDateString() : ''}`,
          referenceId: task.id,
        });
      } catch (notifErr) {
        console.error('Failed to send notification:', notifErr);
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task,
    });
  } catch (error) {
    console.error('Error creating task:', error);
    return res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message || 'Failed to create task',
    });
  }
};

/**
 * Get tasks (role-based)
 * GET /api/tasks?projectId=xxx
 */
const getTasks = async (req, res) => {
  try {
    const { projectId } = req.query;
    const tasks = await taskService.getTasks(req.user.userId, req.user.role, projectId);

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message || 'Failed to fetch tasks',
    });
  }
};

/**
 * Get single task
 * GET /api/tasks/:id
 */
const getTask = async (req, res) => {
  try {
    const task = await taskService.getTaskById(req.params.id);
    if (!task) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Task not found',
      });
    }

    // Employee can only view tasks assigned to them
    if (req.user.role === 'user' && task.assigned_to !== req.user.userId) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: 'You can only view tasks assigned to you',
      });
    }

    return res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    console.error('Error fetching task:', error);
    return res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message || 'Failed to fetch task',
    });
  }
};

/**
 * Update a task
 * PUT /api/tasks/:id
 * Employee: only status of own tasks
 * Manager/Admin: all fields
 */
const updateTask = async (req, res) => {
  try {
    const task = await taskService.getTaskById(req.params.id);
    if (!task) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Task not found',
      });
    }

    const updatedTask = await taskService.updateTask(
      req.params.id,
      req.body,
      req.user.userId,
      req.user.role
    );

    return res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      task: updatedTask,
    });
  } catch (error) {
    console.error('Error updating task:', error);
    const status = error.message.includes('not found')
      ? 404
      : error.message.includes('only')
        ? 403
        : 500;
    return res.status(status).json({
      success: false,
      error: status === 404 ? 'Not Found' : status === 403 ? 'Forbidden' : 'Server Error',
      message: error.message || 'Failed to update task',
    });
  }
};

/**
 * Delete a task
 * DELETE /api/tasks/:id
 * Manager & Admin only
 */
const deleteTask = async (req, res) => {
  try {
    const task = await taskService.getTaskById(req.params.id);
    if (!task) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Task not found',
      });
    }

    const deleted = await taskService.deleteTask(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      task: deleted,
    });
  } catch (error) {
    console.error('Error deleting task:', error);
    const status = error.message.includes('not found') ? 404 : 500;
    return res.status(status).json({
      success: false,
      error: status === 404 ? 'Not Found' : 'Server Error',
      message: error.message || 'Failed to delete task',
    });
  }
};

/**
 * Get task statistics
 * GET /api/tasks/stats
 */
const getTaskStats = async (req, res) => {
  try {
    const stats = await taskService.getTaskStats(req.user.userId, req.user.role);

    return res.status(200).json({
      success: true,
      stats,
    });
  } catch (error) {
    console.error('Error fetching task stats:', error);
    return res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message || 'Failed to fetch task statistics',
    });
  }
};

module.exports = {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  getTaskStats,
};
