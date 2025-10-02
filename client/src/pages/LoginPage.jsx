// client/src/pages/LoginPage.jsx (MUI Version)

import React, { useState } from 'react';
import { useNavigate, useLocation, Link as RouterLink } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

// MUI Components Imports
import { 
    Container, 
    Typography, 
    TextField, 
    Button, 
    Box, 
    Alert, 
    Link,
    Paper 
} from '@mui/material';

const LoginPage = () => {
    const [formData, setFormData] = useState({ email: '', password: '', username: '' });
    const [error, setError] = useState('');
    const [isRegister, setIsRegister] = useState(useLocation().pathname === '/register');
    const navigate = useNavigate();
    const { login } = useAuth();
    
    // ... (handleChange aur toggleView functions same rahenge)
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const toggleView = (path) => {
        setIsRegister(path === '/register');
        navigate(path);
        setError('');
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        
        const url = `http://localhost:5000/api/auth/${isRegister ? 'register' : 'login'}`;
        const data = isRegister 
            ? formData 
            : { email: formData.email, password: formData.password };

        try {
            const response = await axios.post(url, data);
            login(response.data); 
            navigate('/');
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Authentication failed. Please check your credentials.';
            setError(errorMsg);
        }
    };
    
    return (
        <Container component="main" maxWidth="xs">
            <Paper elevation={6} sx={{ padding: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 8 }}>
                
                <Typography component="h1" variant="h5" sx={{ mb: 3, fontWeight: 'bold' }}>
                    {isRegister ? 'Create Your Account' : 'Sign In to Smart Notes'}
                </Typography>
                
                {error && (
                    <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1, width: '100%' }}>
                    {/* Username Field (Only for Register) */}
                    {isRegister && (
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            label="Username"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            autoFocus
                        />
                    )}
                    
                    {/* Email Field */}
                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        label="Email address"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        autoFocus={!isRegister}
                    />
                    
                    {/* Password Field */}
                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        name="password"
                        label="Password"
                        type="password"
                        value={formData.password}
                        onChange={handleChange}
                    />
                    
                    {/* Submit Button */}
                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        sx={{ mt: 3, mb: 2 }}
                    >
                        {isRegister ? 'Register' : 'Sign In'}
                    </Button>
                </Box>
                
                {/* Toggle Link */}
                <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    {isRegister ? (
                        <Typography variant="body2">
                            Already have an account?{' '}
                            <Link component={RouterLink} to="/login" onClick={() => toggleView('/login')}>
                                Sign in here
                            </Link>
                        </Typography>
                    ) : (
                        <Typography variant="body2">
                            Don't have an account?{' '}
                            <Link component={RouterLink} to="/register" onClick={() => toggleView('/register')}>
                                Register for free
                            </Link>
                        </Typography>
                    )}
                </Box>
            </Paper>
        </Container>
    );
};

export default LoginPage;