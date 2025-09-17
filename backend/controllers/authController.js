const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// Generate JWT Token
const generateToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: '7d'
    });
};

// Show login page
const showLogin = (req, res) => {
    if (req.user) {
        return res.redirect('/tasks');
    }
    res.render('auth/login', {
        title: 'Login',
        error: null
    });
};

// Show register page  
const showRegister = (req, res) => {
    if (req.user) {
        return res.redirect('/tasks');
    }
    res.render('auth/register', {
        title: 'Register',
        error: null
    });
};

// Register user
const register = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.render('auth/register', {
                title: 'Register',
                error: errors.array()[0].msg
            });
        }

        const { username, email, password, firstName, lastName } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            return res.render('auth/register', {
                title: 'Register',
                error: 'User with this email or username already exists'
            });
        }

        // Create new user
        const user = new User({
            username,
            email,
            password,
            firstName,
            lastName
        });

        await user.save();

        // Generate token and set cookie
        const token = generateToken(user._id);
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        res.redirect('/tasks');
    } catch (error) {
        console.error('Registration error:', error);
        res.render('auth/register', {
            title: 'Register',
            error: 'Registration failed. Please try again.'
        });
    }
};

// Login user
const login = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.render('auth/login', {
                title: 'Login',
                error: errors.array()[0].msg
            });
        }

        const { login, password } = req.body;

        // Find user by email or username
        const user = await User.findOne({
            $or: [
                { email: login.toLowerCase() },
                { username: login }
            ],
            isActive: true
        });

        if (!user || !(await user.comparePassword(password))) {
            return res.render('auth/login', {
                title: 'Login',
                error: 'Invalid credentials'
            });
        }

        // Generate token and set cookie
        const token = generateToken(user._id);
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        res.redirect('/tasks');
    } catch (error) {
        console.error('Login error:', error);
        res.render('auth/login', {
            title: 'Login',
            error: 'Login failed. Please try again.'
        });
    }
};

// Logout user
const logout = (req, res) => {
    res.clearCookie('token');
    res.redirect('/auth/login');
};

// Export all functions
module.exports = {
    showLogin,
    showRegister,
    register,
    login,
    logout
};
