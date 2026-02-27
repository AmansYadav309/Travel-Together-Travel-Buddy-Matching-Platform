/**
 * Async handler utility to catch errors in async route handlers
 * This is an alternative to catchAsync for more explicit error handling
 * @param {Function} fn - The async function to wrap
 * @returns {Function} - Express middleware function
 */
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
