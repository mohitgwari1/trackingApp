const express = require('express');
const checkinController = require('../controllers/checkinController');
const { authenticateToken } = require('../middleware/auth');
const { validateBody, validateCoordinates } = require('../middleware/validate');

const router = express.Router();

// Get assigned clients for employee
router.get('/clients', authenticateToken, checkinController.getClients);

// Create new check-in
router.post('/',
    authenticateToken,
    validateBody(['client_id', 'latitude', 'longitude']),
    validateCoordinates,
    checkinController.checkIn
);

// Checkout from current location
router.put('/checkout', authenticateToken, checkinController.checkOut);

// Get check-in history
router.get('/history', authenticateToken, checkinController.getHistory);

// Get current active check-in
router.get('/active', authenticateToken, checkinController.getActive);

module.exports = router;
