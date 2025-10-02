// client/src/components/Layout.jsx

import React from 'react';
import { Outlet, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AppBar, Toolbar, Typography, Button, Box, Container } from '@mui/material';

const Layout = () => {
    const { user, logout } = useAuth(); // Auth state
    
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#f4f6f8' }}>
            
            {/* Header: MUI AppBar */}
            <AppBar position="static" color="primary" elevation={3}>
                <Toolbar>
                    <Typography 
                        variant="h6" 
                        component={RouterLink} 
                        to="/" 
                        sx={{ flexGrow: 1, textDecoration: 'none', color: 'white' }}
                    >
                        Smart Notes Writer
                    </Typography>
                    
                    {user && (
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Typography variant="body1" sx={{ mr: 2 }}>
                                Hi, {user.username || user.email.split('@')[0]}
                            </Typography>
                            <Button color="inherit" onClick={logout} sx={{ border: '1px solid white' }}>
                                Logout
                            </Button>
                        </Box>
                    )}
                    
                </Toolbar>
            </AppBar>
            
            {/* Main Content */}
            <Container component="main" sx={{ mt: 4, mb: 4, flexGrow: 1 }}>
                <Outlet />
            </Container>

            {/* Footer */}
            <Box component="footer" sx={{ py: 3, px: 2, mt: 'auto', backgroundColor: '#333' }}>
                <Container maxWidth="lg">
                    <Typography variant="body2" color="white" align="center">
                        © 2024 Smart Notes App | Developed with MERN + AI
                    </Typography>
                </Container>
            </Box>

        </Box>
    );
};

export default Layout;