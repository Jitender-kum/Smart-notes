// smart-notes/server/models/User.js

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true, // Har user ka username alag hona chahiye
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
    },
}, { 
    timestamps: true // Yeh 'createdAt' aur 'updatedAt' fields add karega
});

module.exports = mongoose.model('User', userSchema);