const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify JWT token from cookies
const authenticateToken = async (req, res, next) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.redirect('/auth/login');
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId).select('-password');

        if (!user || !user.isActive) {
            res.clearCookie('token');
            return res.redirect('/auth/login');
        }

        req.user = user;
        res.locals.user = user; // Make user available in all templates
        next();
    } catch (error) {
        console.error('Authentication error:', error);
        res.clearCookie('token');
        res.redirect('/auth/login');
    }
};

// Optional authentication - doesn't redirect if no token
const optionalAuth = async (req, res, next) => {
    try {
        const token = req.cookies.token;

        if (token) {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.userId).select('-password');

            if (user && user.isActive) {
                req.user = user;
                res.locals.user = user;
            }
        }
    } catch (error) {
        // Silent fail for optional auth
        console.error('Optional auth error:', error);
    }
    
    next();
};

module.exports = {
    authenticateToken,
    optionalAuth
};
