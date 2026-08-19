const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticateToken, authorizeRoles } = require('../middleware/auth.middleware');

// GET /api/users -> manager, admin
router.get('/', authenticateToken, authorizeRoles('manager', 'admin'), userController.getUsers);

// PUT /api/users/:id/role -> admin
router.put('/:id/role', authenticateToken, authorizeRoles('admin'), userController.updateUserRole);

// DELETE /api/users/:id -> admin
router.delete('/:id', authenticateToken, authorizeRoles('admin'), userController.deleteUser);

module.exports = router;
