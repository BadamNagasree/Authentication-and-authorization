const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// GET /api/notifications -> All authenticated users
router.get('/', authenticateToken, notificationController.getNotifications);

// PUT /api/notifications/read-all -> Mark all as read
router.put('/read-all', authenticateToken, notificationController.markAllAsRead);

// PUT /api/notifications/:id/read -> Mark one as read
router.put('/:id/read', authenticateToken, notificationController.markAsRead);

module.exports = router;
