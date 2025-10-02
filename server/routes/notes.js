// smart-notes/server/routes/notes.js

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware'); // Middleware import karein
const Note = require('../models/Note'); // Note model import karein

// ------------------------------------
// @route   GET /api/notes
// @desc    Get all notes for the logged-in user
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        // Sirf woh notes laao jiska 'user' field logged-in user ki ID se match kare
        const notes = await Note.find({ user: req.user._id }).sort({ updatedAt: -1 });
        res.json(notes);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching notes.', error: error.message });
    }
});

// @route   POST /api/notes
// @desc    Create a new note
// @access  Private
router.post('/', protect, async (req, res) => {
    const { title, content, tags } = req.body;

    // Check karein ki zaroori data bheja gaya hai ya nahi
    if (!content) {
        return res.status(400).json({ message: 'Content field is required.' });
    }

    try {
        const newNote = new Note({
            user: req.user._id, // User ID middleware se aayegi
            title: title || 'Untitled Note',
            content,
            tags: tags || [],
        });

        const createdNote = await newNote.save();
        res.status(201).json(createdNote);
    } catch (error) {
        res.status(500).json({ message: 'Error creating note.', error: error.message });
    }
});

// @route   PUT /api/notes/:id
// @desc    Update an existing note
// @access  Private
router.put('/:id', protect, async (req, res) => {
    const { title, content, tags, mood } = req.body;

    try {
        const note = await Note.findById(req.params.id);

        if (note && note.user.toString() === req.user._id.toString()) {
            // Note update karein
            note.title = title || note.title;
            note.content = content || note.content;
            note.tags = tags !== undefined ? tags : note.tags;
            note.mood = mood || note.mood;

            const updatedNote = await note.save();
            res.json(updatedNote);
        } else {
            res.status(404).json({ message: 'Note not found or user not authorized.' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Error updating note.', error: error.message });
    }
});

// @route   DELETE /api/notes/:id
// @desc    Delete a note
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);

        if (note && note.user.toString() === req.user._id.toString()) {
            await Note.deleteOne({ _id: req.params.id }); // deleteOne ka use karein
            res.json({ message: 'Note removed successfully.' });
        } else {
            res.status(404).json({ message: 'Note not found or user not authorized.' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Error deleting note.', error: error.message });
    }
});

module.exports = router;