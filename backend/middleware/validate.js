const { errorResponse } = require('../utils/response');

/**
 * Middleware to validate required fields in request body
 * @param {string[]} fields Array of field names to check
 */
const validateBody = (fields) => {
    return (req, res, next) => {
        const missingFields = fields.filter(field => !req.body[field]);

        if (missingFields.length > 0) {
            return errorResponse(
                res,
                `Missing required fields: ${missingFields.join(', ')}`,
                400
            );
        }

        next();
    };
};

/**
 * Middleware to validate email format
 */
const validateEmail = (req, res, next) => {
    const { email } = req.body;
    if (email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return errorResponse(res, 'Invalid email format', 400);
        }
    }
    next();
};

/**
 * Middleware to validate geographic coordinates
 */
const validateCoordinates = (req, res, next) => {
    const { latitude, longitude } = req.body;

    if (latitude !== undefined) {
        if (typeof latitude !== 'number' || latitude < -90 || latitude > 90) {
            return errorResponse(res, 'Invalid latitude. Must be a number between -90 and 90', 400);
        }
    }

    if (longitude !== undefined) {
        if (typeof longitude !== 'number' || longitude < -180 || longitude > 180) {
            return errorResponse(res, 'Invalid longitude. Must be a number between -180 and 180', 400);
        }
    }

    next();
};

module.exports = {
    validateBody,
    validateEmail,
    validateCoordinates
};
