const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { authenticateToken, requireManager } = require('../middleware/auth');

const router = express.Router();

// Get manager dashboard stats
router.get('/manager-stats', authenticateToken, requireManager, dashboardController.getManagerStats);

// Get employee dashboard data
router.get('/employee-stats', authenticateToken, dashboardController.getEmployeeDashboard);

module.exports = router;
