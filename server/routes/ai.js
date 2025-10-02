// smart-notes/server/routes/ai.js

const express = require('express');
const axios = require('axios');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
// NOTE: .env file already loaded in index.js, but re-load here for safety
require('dotenv').config(); 

// 💡 FIX 1: API Key ko har function call mein nikalenge, taaki latest value mile
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent';

// @route   GET /api/ai/rhymes?word=dil
// @desc    Get poetic rhyming words for a given word using Gemini
// @access  Private
router.get('/rhymes', protect, async (req, res) => {
    const { word } = req.query;
    
    // 💡 FIX 2: API Key ko yahan read karein, taaki latest .env value aaye
    const API_KEY = process.env.GEMINI_API_KEY; 

    if (!word || !API_KEY || API_KEY.length < 10) {
        // Agar Key nahi mili ya choti hai, toh error de dein
        console.error("GEMINI_API_KEY is missing or invalid in .env");
        return res.status(400).json({ message: 'Missing Gemini API key or invalid configuration.' });
    }

    // Poetic Prompt: जो AI को बताएगा कि हमें क्या चाहिए
    const prompt = `Give me exactly 7 beautiful, poetic, and high-quality Hindi/Urdu rhyming words for the word "${word}". Do NOT provide any explanation, number the list, or add any introductory text. Just output the comma-separated words.`;

    try {
        const response = await axios.post(
            // API key ko URL mein bhejein
            `${GEMINI_API_URL}?key=${API_KEY}`, 
            {
                // Contents payload
                contents: [{ parts: [{ text: prompt }] }],
                // System Instruction to guide the model's response
                systemInstruction: { parts: [{ text: "You are a professional Hindi/Urdu poet and writer who provides rhyming suggestions." }] },
                // Configuration for creativity
                generationConfig: {
                    temperature: 0.8,
                    maxOutputTokens: 100,
                }
            }
        );

        // Gemini Response Parsing
        const candidate = response.data.candidates?.[0];
        const textResponse = candidate?.content?.parts?.[0]?.text?.trim();

        if (!textResponse) {
             return res.status(500).json({ message: 'Gemini returned empty response. Try a different word.' });
        }
        
        // Comma-separated list को array में बदलें और साफ़ करें
        const rhymes = textResponse
            .split(',')
            .map(item => item.trim().toLowerCase())
            .filter(item => item.length > 0 && item.length < 15); // Junk filtering

        res.json({ word, rhymes });
    } catch (error) {
        console.error('Gemini API Error:', error.response?.data?.error?.message || error.message);
        // 400s या Invalid Key की स्थिति में
        if (error.response && error.response.status >= 400) {
             return res.status(400).json({ message: `AI Service Error: ${error.response.data.error.message || 'Check Gemini Key/Quota'}` });
        }
        res.status(500).json({ message: 'Failed to fetch suggestions from AI service.' });
    }
});

module.exports = router;
