const express = require('express');
const router = express.Router();
const projectController = require('../controllers/project.controller');
const { authenticateToken, authorizeRoles } = require('../middleware/auth.middleware');

// GET /api/projects -> All authenticated users (filtered by role)
router.get('/', authenticateToken, projectController.getProjects);

// GET /api/projects/overview -> Admin only (projects with members and managers)
router.get('/overview', authenticateToken, authorizeRoles('admin'), projectController.getProjectsOverview);

// POST /api/projects -> Manager & Admin only
router.post('/', authenticateToken, authorizeRoles('manager', 'admin'), projectController.createProject);

// GET /api/projects/:id -> All authenticated users (filtered by membership)
router.get('/:id', authenticateToken, projectController.getProject);

// PUT /api/projects/:id -> Manager (own projects) & Admin (all)
router.put('/:id', authenticateToken, authorizeRoles('manager', 'admin'), projectController.updateProject);

// PUT /api/projects/:id/assign-manager -> Admin only
router.put('/:id/assign-manager', authenticateToken, authorizeRoles('admin'), projectController.assignManager);

// DELETE /api/projects/:id -> Admin only
router.delete('/:id', authenticateToken, authorizeRoles('admin'), projectController.deleteProject);

// GET /api/projects/:id/members -> All authenticated users
router.get('/:id/members', authenticateToken, projectController.getMembers);

// POST /api/projects/:id/members -> Manager & Admin only
router.post('/:id/members', authenticateToken, authorizeRoles('manager', 'admin'), projectController.addMember);

// DELETE /api/projects/:id/members/:userId -> Manager & Admin only
router.delete('/:id/members/:userId', authenticateToken, authorizeRoles('manager', 'admin'), projectController.removeMember);

module.exports = router;
