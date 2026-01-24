const express = require('express');
const pool = require('../config/database');
const { authenticateToken, requireManager } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/reports/daily-summary
 * Query parameters: 
 * - date: YYYY-MM-DD (required)
 * - employee_id: filter by specific employee (optional)
 */
router.get('/daily-summary', authenticateToken, requireManager, async (req, res) => {
    try {
        const { date, employee_id } = req.query;

        // 1. Validation
        if (!date) {
            return res.status(400).json({ success: false, message: 'Date parameter is required (YYYY-MM-DD)' });
        }

        // Validate date format using regex
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({ success: false, message: 'Invalid date format. Use YYYY-MM-DD' });
        }

        // 2. Build Query
        // Optimized query: One pass to get stats for all team members
        let query = `
            SELECT 
                u.id as employee_id, 
                u.name as employee_name, 
                u.email,
                COUNT(c.id) as total_checkins,
                COUNT(DISTINCT c.client_id) as unique_clients_visited,
                SUM(
                    CASE 
                        WHEN c.checkout_time IS NOT NULL 
                        THEN (julianday(c.checkout_time) - julianday(c.checkin_time)) * 24 
                        ELSE 0 
                    END
                ) as working_hours
            FROM users u
            LEFT JOIN checkins c ON u.id = c.employee_id AND DATE(c.checkin_time) = ?
            WHERE u.manager_id = ?
        `;

        const params = [date, req.user.id];

        if (employee_id) {
            query += ' AND u.id = ?';
            params.push(employee_id);
        }

        query += ' GROUP BY u.id ORDER BY u.name ASC';

        const [employeeStats] = await pool.execute(query, params);

        // 3. Team-level Aggregation
        const teamAggregate = employeeStats.reduce((acc, emp) => {
            acc.total_checkins += emp.total_checkins || 0;
            acc.total_hours += emp.working_hours || 0;
            if (emp.total_checkins > 0) acc.active_members++;
            return acc;
        }, {
            total_checkins: 0,
            total_hours: 0,
            active_members: 0,
            total_team_members: employeeStats.length
        });

        // 4. Response
        res.json({
            success: true,
            data: {
                date,
                team_stats: teamAggregate,
                employee_breakdown: employeeStats.map(emp => ({
                    ...emp,
                    working_hours: parseFloat((emp.working_hours || 0).toFixed(2))
                }))
            }
        });

    } catch (error) {
        console.error('Daily summary report error:', error);
        res.status(500).json({ success: false, message: 'Failed to generate report' });
    }
});

module.exports = router;
