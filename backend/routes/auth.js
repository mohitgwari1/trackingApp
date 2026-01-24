const express = require('express');
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const { validateBody, validateEmail } = require('../middleware/validate');

const router = express.Router();

// Login
router.post('/login', validateBody(['email', 'password']), validateEmail, authController.login);

// Get current user profile
router.get('/me', authenticateToken, authController.getProfile);

module.exports = router;
