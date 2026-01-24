const pool = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Get manager dashboard statistics
 */
const getManagerStats = async (req, res) => {
    try {
        // Today's team stats
        const [todayStats] = await pool.execute(
            `SELECT 
                COUNT(*) as total_checkins,
                COUNT(DISTINCT employee_id) as active_employees
             FROM checkins 
             WHERE DATE(checkin_time) = CURRENT_DATE`
        );

        // Recent check-ins
        const [recentCheckins] = await pool.execute(
            `SELECT ch.*, u.name as employee_name, c.name as client_name
             FROM checkins ch
             INNER JOIN users u ON ch.employee_id = u.id
             INNER JOIN clients c ON ch.client_id = c.id
             ORDER BY ch.checkin_time DESC LIMIT 10`
        );

        return successResponse(res, {
            summary: todayStats[0],
            recent_activity: recentCheckins
        });
    } catch (error) {
        return errorResponse(res, 'Failed to fetch manager stats');
    }
};

/**
 * Get employee dashboard data
 */
const getEmployeeDashboard = async (req, res) => {
    try {
        // Employee stats for today
        const [todayStats] = await pool.execute(
            `SELECT COUNT(*) as checkins_count
             FROM checkins 
             WHERE employee_id = ? AND DATE(checkin_time) = CURRENT_DATE`,
            [req.user.id]
        );

        // Assigned clients
        const [assignedClients] = await pool.execute(
            `SELECT c.* FROM clients c
             INNER JOIN employee_clients ec ON c.id = ec.client_id
             WHERE ec.employee_id = ?`,
            [req.user.id]
        );

        return successResponse(res, {
            today_stats: todayStats[0],
            assigned_clients: assignedClients
        });
    } catch (error) {
        return errorResponse(res, 'Failed to fetch employee dashboard data');
    }
};

module.exports = {
    getManagerStats,
    getEmployeeDashboard
};
