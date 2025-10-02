// smart-notes/server/models/Note.js

const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
    user: {
        // Kis user ka note hai, yeh reference store karega
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User', // Iska reference 'User' model se aayega
    },
    title: {
        type: String,
        required: true,
        default: 'Untitled Note',
    },
    content: {
        type: String,
        required: true,
    },
    tags: [{
        type: String, // Jaise: 'shayari', 'idea', 'story'
        default: [],
    }],
    mood: {
        type: String, // Jaise: 'happy', 'sad', AI se aayega
        default: 'neutral',
    }
}, { 
    timestamps: true // CreatedAt aur UpdatedAt
});

module.exports = mongoose.model('Note', noteSchema);