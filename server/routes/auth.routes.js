const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

// Public Auth Routes
router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/google', authController.googleRedirect);
router.get('/google/callback', authController.googleCallback);
router.post('/logout', authController.logout);

module.exports = router;
