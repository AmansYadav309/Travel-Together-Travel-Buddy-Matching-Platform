const ExpressError = require('../utils/ExpressError');

/**
 * 404 Not Found middleware
 * Handles requests to non-existent routes
 */
const notFound = (req, res, next) => {
    const error = new ExpressError(`Not Found - ${req.originalUrl}`, 404);
    next(error);
};

module.exports = notFound;
