/**
 * Higher-order function to catch async errors and pass them to error handling middleware
 * Wraps async route handlers to automatically catch and forward errors
 * @param {Function} fn - The async function to wrap
 * @returns {Function} - Wrapped function that catches errors
 */
const catchAsync = (fn) => {
    return (req, res, next) => {
        fn(req, res, next).catch(next);
    };
};

module.exports = catchAsync;
