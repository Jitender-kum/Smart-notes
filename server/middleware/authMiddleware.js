// smart-notes/server/middleware/authMiddleware.js

const jwt = require('jsonwebtoken');
const User = require('../models/User'); // User model import karein

const protect = async (req, res, next) => {
    let token;

    // Check karein ki request headers mein token hai ya nahi
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            // Token ko extract karein (Bearer space ke baad)
            token = req.headers.authorization.split(' ')[1];

            // Token ko verify karein (using JWT_SECRET)
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // User ko database se dhoondein (password ko chhodkar) aur request object mein jod dein
            req.user = await User.findById(decoded.id).select('-password');

            // Agar user mil gaya, toh next route function par chalein
            next();
        } catch (error) {
            console.error('Token verification failed:', error);
            res.status(401).json({ message: 'Not authorized, token failed.' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token.' });
    }
};

module.exports = { protect };