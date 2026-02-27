const ExpressError = require('./ExpressError');

/**
 * Validates required fields in request body
 * @param {Object} data - The data to validate
 * @param {Array} requiredFields - Array of required field names
 * @throws {ExpressError} - Throws error if validation fails
 */
const validateRequired = (data, requiredFields) => {
    const missingFields = requiredFields.filter(field => !data[field] || data[field].toString().trim() === '');
    
    if (missingFields.length > 0) {
        throw new ExpressError(`Missing required fields: ${missingFields.join(', ')}`, 400);
    }
};

/**
 * Validates email format
 * @param {string} email - Email to validate
 * @throws {ExpressError} - Throws error if email format is invalid
 */
const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        throw new ExpressError('Invalid email format', 400);
    }
};

/**
 * Validates password strength
 * @param {string} password - Password to validate
 * @param {number} minLength - Minimum password length (default: 6)
 * @throws {ExpressError} - Throws error if password doesn't meet requirements
 */
const validatePassword = (password, minLength = 6) => {
    if (password.length < minLength) {
        throw new ExpressError(`Password must be at least ${minLength} characters long`, 400);
    }
};

/**
 * Sanitizes string input by trimming whitespace
 * @param {string} input - Input string to sanitize
 * @returns {string} - Sanitized string
 */
const sanitizeString = (input) => {
    return input ? input.toString().trim() : '';
};

module.exports = {
    validateRequired,
    validateEmail,
    validatePassword,
    sanitizeString
};
