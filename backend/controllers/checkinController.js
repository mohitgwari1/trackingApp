const pool = require('../config/database');
const { calculateDistance } = require('../utils/geo');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Get assigned clients for employee
 */
const getClients = async (req, res) => {
    try {
        let query;
        let params = [];

        if (req.user.role === 'manager') {
            // Managers can see all clients
            query = 'SELECT * FROM clients ORDER BY name ASC';
        } else {
            // Employees see only assigned clients
            query = `SELECT c.* FROM clients c
                     INNER JOIN employee_clients ec ON c.id = ec.client_id
                     WHERE ec.employee_id = ?
                     ORDER BY c.name ASC`;
            params = [req.user.id];
        }

        const [clients] = await pool.execute(query, params);
        return successResponse(res, clients);
    } catch (error) {
        return errorResponse(res, 'Failed to fetch clients');
    }
};

/**
 * Handle new check-in
 */
const checkIn = async (req, res) => {
    try {
        const { client_id, latitude, longitude, notes } = req.body;

        if (!client_id) {
            return errorResponse(res, 'Client ID is required', 400);
        }

        // Check assignments ONLY for employees
        if (req.user.role !== 'manager') {
            const [assignments] = await pool.execute(
                'SELECT * FROM employee_clients WHERE employee_id = ? AND client_id = ?',
                [req.user.id, client_id]
            );

            if (assignments.length === 0) {
                return errorResponse(res, 'You are not assigned to this client', 403);
            }
        }

        // Check for existing active check-in
        const [activeCheckins] = await pool.execute(
            "SELECT * FROM checkins WHERE employee_id = ? AND status = 'checked_in'",
            [req.user.id]
        );

        if (activeCheckins.length > 0) {
            return errorResponse(res, 'You already have an active check-in. Please checkout first.', 400);
        }

        // Get client coordinates
        const [clients] = await pool.execute(
            'SELECT latitude, longitude FROM clients WHERE id = ?',
            [client_id]
        );

        if (clients.length === 0) {
            return errorResponse(res, 'Client not found', 404);
        }

        const client = clients[0];
        const distance = calculateDistance(
            latitude,
            longitude,
            client.latitude,
            client.longitude
        );

        const [result] = await pool.execute(
            `INSERT INTO checkins (employee_id, client_id, latitude, longitude, distance_from_client, notes, status)
             VALUES (?, ?, ?, ?, ?, ?, 'checked_in')`,
            [req.user.id, client_id, latitude, longitude, distance, notes || null]
        );

        return successResponse(res, {
            id: result.insertId,
            distance_from_client: distance
        }, 'Checked in successfully', 201);
    } catch (error) {
        return errorResponse(res, 'Check-in failed');
    }
};

/**
 * Handle checkout
 */
const checkOut = async (req, res) => {
    try {
        const [activeCheckins] = await pool.execute(
            'SELECT * FROM checkins WHERE employee_id = ? ORDER BY checkin_time DESC LIMIT 1',
            [req.user.id]
        );

        if (activeCheckins.length === 0) {
            return errorResponse(res, 'No active check-in found', 404);
        }

        await pool.execute(
            "UPDATE checkins SET checkout_time = CURRENT_TIMESTAMP, status = 'checked_out' WHERE id = ?",
            [activeCheckins[0].id]
        );

        return successResponse(res, null, 'Checked out successfully');
    } catch (error) {
        return errorResponse(res, 'Checkout failed');
    }
};

/**
 * Get check-in history
 */
const getHistory = async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        let query = `
            SELECT ch.*, c.name as client_name, c.address as client_address
            FROM checkins ch
            INNER JOIN clients c ON ch.client_id = c.id
            WHERE ch.employee_id = ?
        `;
        const params = [req.user.id];

        if (start_date) {
            query += ` AND DATE(ch.checkin_time) >= ?`;
            params.push(start_date);
        }
        if (end_date) {
            query += ` AND DATE(ch.checkin_time) <= ?`;
            params.push(end_date);
        }

        query += ' ORDER BY ch.checkin_time DESC';

        const [checkins] = await pool.execute(query, params);

        return successResponse(res, checkins);
    } catch (error) {
        return errorResponse(res, 'Failed to fetch history');
    }
};

/**
 * Get current active check-in
 */
const getActive = async (req, res) => {
    try {
        const [checkins] = await pool.execute(
            `SELECT ch.*, c.name as client_name 
             FROM checkins ch
             INNER JOIN clients c ON ch.client_id = c.id
             WHERE ch.employee_id = ? AND ch.status = 'checked_in'
             ORDER BY ch.checkin_time DESC LIMIT 1`,
            [req.user.id]
        );

        return successResponse(res, checkins.length > 0 ? checkins[0] : null);
    } catch (error) {
        return errorResponse(res, 'Failed to fetch active check-in');
    }
};

module.exports = {
    getClients,
    checkIn,
    checkOut,
    getHistory,
    getActive
};
