const pool = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Generate daily summary report
 */
const getDailySummary = async (req, res) => {
    try {
        const { date, employee_id } = req.query;

        if (!date) {
            return errorResponse(res, 'Date parameter is required (YYYY-MM-DD)', 400);
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return errorResponse(res, 'Invalid date format. Use YYYY-MM-DD', 400);
        }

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

        return successResponse(res, {
            date,
            team_stats: teamAggregate,
            employee_breakdown: employeeStats.map(emp => ({
                ...emp,
                working_hours: parseFloat((emp.working_hours || 0).toFixed(2))
            }))
        });

    } catch (error) {
        return errorResponse(res, 'Failed to generate report');
    }
};

module.exports = {
    getDailySummary
};
