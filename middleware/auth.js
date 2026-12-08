// Check whether the user is logged in.
function requireLogin(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/login');
    }

    next();
}

// Handle errors in asynchronous routes.
function asyncHandler(handler) {
    return (req, res, next) => {
        Promise.resolve(handler(req, res, next)).catch(next);
    };
}

// Export both functions for use in routes.
module.exports = { requireLogin, asyncHandler };