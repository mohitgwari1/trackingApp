const express = require('express');
const reportsController = require('../controllers/reportsController');
const { authenticateToken, requireManager } = require('../middleware/auth');

const router = express.Router();

// Daily summary report
router.get('/daily-summary', authenticateToken, requireManager, reportsController.getDailySummary);

module.exports = router;
