const express = require('express');
const router = express.Router();
const taskController = require('../controllers/task.controller');
const { authenticateToken, authorizeRoles } = require('../middleware/auth.middleware');

// GET /api/tasks -> All authenticated users (filtered by role)
router.get('/', authenticateToken, taskController.getTasks);

// GET /api/tasks/stats -> All authenticated users
router.get('/stats', authenticateToken, taskController.getTaskStats);

// POST /api/tasks -> Manager & Admin only
router.post('/', authenticateToken, authorizeRoles('manager', 'admin'), taskController.createTask);

// GET /api/tasks/:id -> All authenticated users (filtered by assignment)
router.get('/:id', authenticateToken, taskController.getTask);

// PUT /api/tasks/:id -> All authenticated users (Employee: status only on own tasks)
router.put('/:id', authenticateToken, taskController.updateTask);

// DELETE /api/tasks/:id -> Manager & Admin only
router.delete('/:id', authenticateToken, authorizeRoles('manager', 'admin'), taskController.deleteTask);

module.exports = router;
