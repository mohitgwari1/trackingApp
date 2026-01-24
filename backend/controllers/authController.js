const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response');

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-key';

/**
 * Handle user login
 */
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return errorResponse(res, 'Email and password required', 400);
        }

        const [users] = await pool.execute(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return errorResponse(res, 'Invalid credentials', 401);
        }

        const user = users[0];
        const isValidPassword = await bcrypt.compare(password, user.password);

        if (!isValidPassword) {
            return errorResponse(res, 'Invalid credentials', 401);
        }

        // Generate token - exclude password from payload for security
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role, name: user.name },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        return successResponse(res, {
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        }, 'Login successful');
    } catch (error) {
        return errorResponse(res, 'Login failed');
    }
};

/**
 * Get current user profile
 */
const getProfile = async (req, res) => {
    try {
        const [users] = await pool.execute(
            'SELECT id, name, email, role FROM users WHERE id = ?',
            [req.user.id]
        );

        if (users.length === 0) {
            return errorResponse(res, 'User not found', 404);
        }

        return successResponse(res, users[0]);
    } catch (error) {
        return errorResponse(res, 'Failed to fetch profile');
    }
};

module.exports = {
    login,
    getProfile
};
