import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CircularProgress, Box } from '@mui/material'; // MUI components import karein

const ProtectedRoute = () => {
    const { user, loading } = useAuth();

    if (loading) {
        // Loading state
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
                <CircularProgress />
            </Box>
        );
    }

    // Fix: user और user.token दोनों को चेक करना ज़रूरी है।
    // Navigate में 'replace' prop लगाना ज़रूरी है ताकि infinite loop से बचें।
    return user && user.token ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
