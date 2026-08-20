const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chat.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// POST /api/chat -> All authenticated users
router.post('/', authenticateToken, chatController.chat);

module.exports = router;
