import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useNotes } from '../context/NotesContext';
import { Container, Typography, TextField, Button, Box, Paper, Chip, Alert, CircularProgress, Popover, List, ListItem, ListItemButton, ListItemText } from '@mui/material';
import axios from 'axios'; // Axios for AI API calls

// API instance for AI calls
const api = axios.create({
    baseURL: 'http://localhost:5000/api',
});

const NoteEditor = () => {
    const { id } = useParams();
    const isEditMode = Boolean(id);

    const { notes, addNote, updateNote, notesLoading } = useNotes();
    const navigate = useNavigate();

    const existingNote = isEditMode ? notes.find(n => n._id === id) : null;
    
    // Core Note States
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [tags, setTags] = useState([]);
    
    // UI/Utility States
    const [tagsInput, setTagsInput] = useState('');
    const [error, setError] = useState(null);

    // 💡 AI Suggestion States
    const [suggestions, setSuggestions] = useState([]);
    const [anchorEl, setAnchorEl] = useState(null); 
    const editorRef = useRef(null); 
    const debounceTimeoutRef = useRef(null); 
    const [highlightedIndex, setHighlightedIndex] = useState(-1); // NEW: Highlighting ke liye state

    // --- Core Loading/Data Logic (Same as before) ---
    useEffect(() => {
        if (isEditMode) {
            if (notesLoading) return; 

            if (existingNote) {
                setTitle(existingNote.title || '');
                setContent(existingNote.content || '');
                setTags(existingNote.tags || []);
            } else if (notes.length > 0) {
                setError("Note not found or you don't have access. Redirecting...");
                setTimeout(() => navigate('/'), 2000); 
            }
        }
    }, [isEditMode, notesLoading, existingNote, navigate, notes.length]);


    // --- AI Suggestion Functions ---

    const getToken = () => JSON.parse(localStorage.getItem('user'))?.token;

    const fetchRhymes = useCallback(async (lastWord) => {
        const token = getToken();
        if (!token || lastWord.length < 2) return setSuggestions([]);

        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const response = await api.get(`/ai/rhymes?word=${lastWord}`, config);
            
            if (response.data.rhymes && response.data.rhymes.length > 0) {
                setSuggestions(response.data.rhymes);
                setAnchorEl(editorRef.current);
                setHighlightedIndex(0); // Default first item highlight karein
            } else {
                setSuggestions([]);
                setAnchorEl(null);
                setHighlightedIndex(-1);
            }
        } catch (err) {
            console.error('AI API Error:', err);
            setSuggestions([]);
            setAnchorEl(null);
            setHighlightedIndex(-1);
        }
    }, []);

    const handleContentChange = (e) => {
        const newContent = e.target.value;
        setContent(newContent);
        setHighlightedIndex(-1); // Input change hone par highlight reset karein
        
        if (debounceTimeoutRef.current) {
            clearTimeout(debounceTimeoutRef.current);
        }

        const words = newContent.trim().split(/\s+/);
        const currentLastWord = words[words.length - 1];

        if (currentLastWord.length >= 2) {
            debounceTimeoutRef.current = setTimeout(() => {
                fetchRhymes(currentLastWord);
            }, 500); 
        } else {
            setSuggestions([]);
            setAnchorEl(null);
        }
    };

    const handleSelectSuggestion = (suggestion) => {
        // Words ko content se nikalte hain.
        const words = content.trim().split(/\s+/);
        
        // Aakhri word ko hataane ke bajaye, uske baad naya word jodein.
        words.push(suggestion); // Naya word jodein (jo rhyme hai)
        
        // Content ko update karein, aur naye word ke baad ek space de dein.
        setContent(words.join(' ') + ' '); 
        
        setSuggestions([]);
        setAnchorEl(null);
        setHighlightedIndex(-1);
        // Focus wapas editor par laayein
        editorRef.current.focus(); 
    };
    
    // 💡 Keyboard Navigation Handler
    const handleKeyDown = (e) => {
        // Sirf tab chalao jab suggestions active hon
        if (suggestions.length === 0) return;

        // Agar list visible hai
        if (suggestions.length > 0) {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setHighlightedIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : 0));
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setHighlightedIndex(prev => (prev > 0 ? prev - 1 : suggestions.length - 1));
            } 
            // 💡 Tab aur Enter se Auto-fill
            else if (e.key === 'Enter' || e.key === 'Tab') {
                if (highlightedIndex !== -1) {
                    // CRITICAL FIX: Default action rokein jab suggestion select ho raha ho
                    e.preventDefault(); 
                    handleSelectSuggestion(suggestions[highlightedIndex]);
                }
            } 
        }
    };


    // --- CRUD and Tag Functions (Same as before) ---
    const handleAddTag = () => {
        if (tagsInput.trim() !== '' && !tags.includes(tagsInput.trim()) && tags.length < 5) {
            setTags([...tags, tagsInput.trim()]);
            setTagsInput('');
        }
    };

    const handleRemoveTag = (tagToRemove) => {
        setTags(tags.filter(tag => tag !== tagToRemove));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setError(null);
        
        if (content.trim() === '') {
            setError("Note content cannot be empty.");
            return;
        }

        const noteData = { title: title || 'Untitled Note', content, tags };

        try {
            if (isEditMode) {
                await updateNote(id, noteData); 
            } else {
                await addNote(noteData); 
            }
            navigate('/'); 
        } catch (err) {
            setError("Failed to save/update note. Please check server connection.");
        }
    };

    // --- Conditional Render (Same as before) ---
    if (isEditMode && notesLoading && !existingNote) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
                <CircularProgress />
            </Box>
        );
    }
    
    if (isEditMode && !existingNote && notes.length > 0) {
        return (
            <Container maxWidth="md" sx={{ mt: 4 }}>
                <Alert severity="error">Note not found or you don't have access. Redirecting...</Alert>
            </Container>
        );
    }


    // --- Main UI Render ---
    return (
        <Container maxWidth="md" sx={{ mt: 4 }}>
            <Paper elevation={8} sx={{ p: 4, borderRadius: '12px' }}>
                <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 3 }}>
                    {isEditMode ? 'Edit Note' : 'Create New Note'}
                </Typography>

                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                <Box component="form" onSubmit={handleSave} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    
                    {/* Title Field */}
                    <TextField
                        label="Title (Optional)"
                        value={title} 
                        onChange={(e) => setTitle(e.target.value)}
                        fullWidth
                        variant="outlined"
                    />

                    {/* Content Field (Core Editor) */}
                    <TextField
                        label="Your Thoughts, Shayari, or Article Here"
                        value={content} 
                        onChange={handleContentChange} 
                        // 💡 NEW: onKeyDown handler lagaya
                        onKeyDown={handleKeyDown}
                        multiline
                        rows={10}
                        required
                        fullWidth
                        variant="outlined"
                        inputRef={editorRef} 
                    />
                    
                    {/* 💡 AI Suggestion Popover (Updated for Highlighting/Width) */}
                    <Popover
                        open={suggestions.length > 0 && Boolean(anchorEl)}
                        anchorEl={anchorEl}
                        onClose={() => setAnchorEl(null)}
                        anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'left',
                        }}
                        transformOrigin={{
                            vertical: 'top',
                            horizontal: 'left',
                        }}
                    >
                        <List 
                            dense 
                            // 💡 Fix: Popover ki width TextField jitni karein
                            sx={{ 
                                width: editorRef.current?.clientWidth,
                                maxHeight: 200, 
                                overflow: 'auto', 
                                bgcolor: 'background.paper' 
                            }}
                        >
                            {suggestions.map((suggestion, index) => (
                                <ListItem key={index} disablePadding>
                                    <ListItemButton 
                                        onClick={() => handleSelectSuggestion(suggestion)}
                                        // 💡 CRITICAL FIX: onMouseDown preventDefault: Focus lock aur Enter/Tab key se save ko rokta hai
                                        onMouseDown={(e) => {
                                            e.preventDefault(); 
                                            handleSelectSuggestion(suggestion);
                                        }}
                                        // Highlight logic
                                        sx={{ 
                                            backgroundColor: index === highlightedIndex ? '#e0e0e0' : 'transparent' 
                                        }}
                                    >
                                        <ListItemText primary={suggestion} />
                                    </ListItemButton>
                                </ListItem>
                            ))}
                        </List>
                    </Popover>


                    {/* Tags Section (Same as before) */}
                    <Box>
                        <Typography variant="subtitle1" sx={{ mb: 1 }}>Tags ({tags.length}/5)</Typography>
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 1 }}>
                            <TextField
                                label="Add a Tag"
                                size="small"
                                value={tagsInput}
                                onChange={(e) => setTagsInput(e.target.value)}
                                onKeyPress={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAddTag();
                                    }
                                }}
                                disabled={tags.length >= 5}
                            />
                            <Button variant="outlined" size="small" onClick={handleAddTag} disabled={tags.length >= 5 || tagsInput.trim() === ''}>
                                Add
                            </Button>
                        </Box>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {tags.map((tag) => (
                                <Chip 
                                    key={tag} 
                                    label={tag} 
                                    onDelete={() => handleRemoveTag(tag)} 
                                    color="secondary" 
                                    variant="filled"
                                />
                            ))}
                        </Box>
                    </Box>

                    {/* Action Buttons (Same as before) */}
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 3 }}>
                        <Button variant="outlined" onClick={() => navigate('/')}>
                            Cancel
                        </Button>
                        {/* Save Button: Form type submit hai, to Enter se yahi chalega */}
                        <Button type="submit" variant="contained" color="primary">
                            {isEditMode ? 'Save Changes' : 'Save Note'}
                        </Button>
                    </Box>
                </Box>
            </Paper>
        </Container>
    );
};

export default NoteEditor;
