// smart-notes/server/routes/auth.js

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs'); // Password hashing ke liye
const jwt = require('jsonwebtoken'); // Token generation ke liye
const User = require('../models/User'); // User model import karein

// ---------------------------
// Helper function to generate JWT token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d', // Token 30 din mein expire ho jayega
    });
};
// ---------------------------

// @route   POST /api/auth/register
// @desc    Register new user
router.post('/register', async (req, res) => {
    const { username, email, password } = req.body;

    try {
        // 1. Check if user already exists
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: 'User already exists with this email.' });
        }

        // 2. Hash Password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 3. Create New User
        user = new User({
            username,
            email,
            password: hashedPassword,
        });

        await user.save();

        // 4. Generate Token and Respond
        res.status(201).json({
            _id: user._id,
            username: user.username,
            email: user.email,
            token: generateToken(user._id),
        });

    } catch (error) {
        res.status(500).json({ message: 'Server error during registration.', error: error.message });
    }
});


// @route   POST /api/auth/login
// @desc    Authenticate user & get token
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        // 1. Find User by Email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid Credentials.' });
        }

        // 2. Check Password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid Credentials.' });
        }

        // 3. Generate Token and Respond
        res.json({
            _id: user._id,
            username: user.username,
            email: user.email,
            token: generateToken(user._id),
        });

    } catch (error) {
        res.status(500).json({ message: 'Server error during login.', error: error.message });
    }
});


const { protect } = require('../middleware/authMiddleware'); // Import the middleware

// @route   GET /api/auth/profile
// @desc    Get user profile (Private/Protected Route)
// @access  Private
router.get('/profile', protect, (req, res) => {
    // Agar 'protect' middleware successful ho gaya, toh req.user mein user ki details hongi
    res.json({
        id: req.user._id,
        username: req.user.username,
        email: req.user.email,
        message: 'You accessed a protected route!'
    });
});

module.exports = router;
