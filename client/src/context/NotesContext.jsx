import React, { createContext, useState, useContext, useCallback } from 'react'; // useCallback import karein
import axios from 'axios';
import { useAuth } from './AuthContext';

const NotesContext = createContext();

export const useNotes = () => {
    return useContext(NotesContext);
};

// API instance jismein base URL set hai
const api = axios.create({
    baseURL: 'http://localhost:5000/api',
});

export const NotesProvider = ({ children }) => {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { user, logout } = useAuth(); 
    
    // Auth header tayyar karne ke liye function
    const getAuthHeader = useCallback(() => {
        return {
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${user?.token}`, 
            },
        };
    }, [user?.token]); // Header tab hi badlega jab token badle

    // 1. Fetch All Notes Function (useCallback se wrap kiya gaya)
    const fetchNotes = useCallback(async () => {
        if (!user?.token) return;

        setLoading(true);
        try {
            const { data } = await api.get('/notes', getAuthHeader());
            setNotes(data);
            setError(null);
        } catch (err) {
            console.error("Error fetching notes:", err);
            // Agar token expire ho jaaye, toh logout kar dein
            if (err.response?.status === 401) { logout(); }
            setError('Failed to load notes.');
        } finally {
            setLoading(false);
        }
    }, [user?.token, logout, getAuthHeader]); // Dependencies mein sirf zaroori values

    // 2. Add New Note Function (useCallback se wrap kiya gaya)
    const addNote = useCallback(async (newNoteData) => {
        try {
            const { data } = await api.post('/notes', newNoteData, getAuthHeader());
            setNotes((prevNotes) => [data, ...prevNotes]);
            return data;
        } catch (err) {
            setError('Failed to create note.');
            throw err;
        }
    }, [getAuthHeader]);

    // 3. Update Note Function (useCallback se wrap kiya gaya)
    const updateNote = useCallback(async (id, updateData) => {
        try {
            const { data } = await api.put(`/notes/${id}`, updateData, getAuthHeader());
            setNotes((prevNotes) => 
                prevNotes.map(note => (note._id === id ? data : note))
            );
            return data;
        } catch (err) {
            setError('Failed to update note.');
            throw err;
        }
    }, [getAuthHeader]);

    // 4. Delete Note Function (useCallback se wrap kiya gaya)
    const deleteNote = useCallback(async (id) => {
        try {
            await api.delete(`/notes/${id}`, getAuthHeader());
            setNotes((prevNotes) => prevNotes.filter(note => note._id !== id));
            setError(null);
        } catch (err) {
            setError('Failed to delete note.');
            throw err;
        }
    }, [getAuthHeader]);


    const value = {
        notes,
        loading,
        error,
        fetchNotes,
        addNote,
        updateNote,
        deleteNote,
    };

    return (
        <NotesContext.Provider value={value}>
            {children}
        </NotesContext.Provider>
    );
};
