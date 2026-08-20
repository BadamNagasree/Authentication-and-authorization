const projectService = require('../services/project.service');
const notificationService = require('../services/notification.service');

/**
 * Create a new project
 * POST /api/projects
 * Manager & Admin only
 */
const createProject = async (req, res) => {
  try {
    const { name, description, status } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Project name is required',
      });
    }

    const project = await projectService.createProject({
      name,
      description,
      status,
      createdBy: req.user.userId,
    });

    return res.status(201).json({
      success: true,
      message: 'Project created successfully',
      project,
    });
  } catch (error) {
    console.error('Error creating project:', error);
    return res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message || 'Failed to create project',
    });
  }
};

/**
 * Get all projects (role-based)
 * GET /api/projects
 */
const getProjects = async (req, res) => {
  try {
    const projects = await projectService.getProjects(req.user.userId, req.user.role);
    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error('Error fetching projects:', error);
    return res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message || 'Failed to fetch projects',
    });
  }
};

/**
 * Get single project by ID
 * GET /api/projects/:id
 */
const getProject = async (req, res) => {
  try {
    const project = await projectService.getProjectById(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Project not found',
      });
    }

    // Employee can only view projects they're a member of
    if (req.user.role === 'user') {
      const isMember = await projectService.isProjectMember(project.id, req.user.userId);
      if (!isMember) {
        return res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'You are not a member of this project',
        });
      }
    }

    // Get members
    const members = await projectService.getProjectMembers(project.id);

    return res.status(200).json({
      success: true,
      project,
      members,
    });
  } catch (error) {
    console.error('Error fetching project:', error);
    return res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message || 'Failed to fetch project',
    });
  }
};

/**
 * Update a project
 * PUT /api/projects/:id
 * Manager can update projects they created; Admin can update all
 */
const updateProject = async (req, res) => {
  try {
    const { name, description, status } = req.body;
    const project = await projectService.getProjectById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Project not found',
      });
    }

    // Managers can only update their own projects
    if (req.user.role === 'manager' && project.created_by !== req.user.userId) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: 'Managers can only update projects they created',
      });
    }

    const updatedProject = await projectService.updateProject(req.params.id, {
      name,
      description,
      status,
    });

    return res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      project: updatedProject,
    });
  } catch (error) {
    console.error('Error updating project:', error);
    const status = error.message.includes('not found') ? 404 : 500;
    return res.status(status).json({
      success: false,
      error: status === 404 ? 'Not Found' : 'Server Error',
      message: error.message || 'Failed to update project',
    });
  }
};

/**
 * Delete a project
 * DELETE /api/projects/:id
 * Admin only
 */
const deleteProject = async (req, res) => {
  try {
    const project = await projectService.getProjectById(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Project not found',
      });
    }

    const deleted = await projectService.deleteProject(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Project deleted successfully',
      project: deleted,
    });
  } catch (error) {
    console.error('Error deleting project:', error);
    const status = error.message.includes('not found') ? 404 : 500;
    return res.status(status).json({
      success: false,
      error: status === 404 ? 'Not Found' : 'Server Error',
      message: error.message || 'Failed to delete project',
    });
  }
};

/**
 * Add member to project
 * POST /api/projects/:id/members
 * Manager & Admin only
 */
const addMember = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'User ID is required',
      });
    }

    // Check project exists
    const project = await projectService.getProjectById(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Project not found',
      });
    }

    const member = await projectService.addProjectMember(
      req.params.id,
      userId,
      req.user.userId
    );

    // Notify the user they were added to a project
    try {
      const notificationService = require('../services/notification.service');
      await notificationService.createNotification({
        userId: userId,
        type: 'project_assigned',
        title: 'Added to Project',
        message: `You have been added to project "${project.name}" by ${req.user.name}.`,
        referenceId: project.id,
      });
    } catch (notifErr) {
      console.error('Failed to send project notification:', notifErr);
    }

    return res.status(201).json({
      success: true,
      message: 'Member added to project',
      member,
    });
  } catch (error) {
    console.error('Error adding project member:', error);
    const status = error.message.includes('already') ? 409 : 500;
    return res.status(status).json({
      success: false,
      error: status === 409 ? 'Conflict' : 'Server Error',
      message: error.message || 'Failed to add member',
    });
  }
};

/**
 * Remove member from project
 * DELETE /api/projects/:id/members/:userId
 * Manager & Admin only
 */
const removeMember = async (req, res) => {
  try {
    const project = await projectService.getProjectById(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Project not found',
      });
    }

    const removed = await projectService.removeProjectMember(
      req.params.id,
      req.params.userId
    );

    return res.status(200).json({
      success: true,
      message: 'Member removed from project',
      member: removed,
    });
  } catch (error) {
    console.error('Error removing project member:', error);
    const status = error.message.includes('not found') ? 404 : 500;
    return res.status(status).json({
      success: false,
      error: status === 404 ? 'Not Found' : 'Server Error',
      message: error.message || 'Failed to remove member',
    });
  }
};

/**
 * Get project members
 * GET /api/projects/:id/members
 */
const getMembers = async (req, res) => {
  try {
    const project = await projectService.getProjectById(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Project not found',
      });
    }

    const members = await projectService.getProjectMembers(req.params.id);

    return res.status(200).json({
      success: true,
      count: members.length,
      members,
    });
  } catch (error) {
    console.error('Error fetching project members:', error);
    return res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message || 'Failed to fetch project members',
    });
  }
};

/**
 * Get all projects with members overview (Admin only)
 * GET /api/projects/overview
 */
const getProjectsOverview = async (req, res) => {
  try {
    const projects = await projectService.getProjectsWithMembers();
    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error('Error fetching projects overview:', error);
    return res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message || 'Failed to fetch projects overview',
    });
  }
};

/**
 * Assign a manager to a project (Admin only)
 * PUT /api/projects/:id/assign-manager
 */
const assignManager = async (req, res) => {
  try {
    const { managerId } = req.body;

    if (!managerId) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Manager ID is required',
      });
    }

    const project = await projectService.getProjectById(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Project not found',
      });
    }

    const updatedProject = await projectService.assignManagerToProject(req.params.id, managerId);

    return res.status(200).json({
      success: true,
      message: 'Manager assigned to project successfully',
      project: updatedProject,
    });
  } catch (error) {
    console.error('Error assigning manager:', error);
    return res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message || 'Failed to assign manager',
    });
  }
};

module.exports = {
  createProject,
  getProjects,
  getProject,
  getProjectsOverview,
  assignManager,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
  getMembers,
};
