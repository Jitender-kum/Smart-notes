// client/src/context/AuthContext.jsx

import React, { createContext, useState, useEffect, useContext } from 'react';

// 1. Context object create karein
const AuthContext = createContext();

// 2. Custom Hook to use AuthContext easily
export const useAuth = () => {
    return useContext(AuthContext);
};

// 3. Provider Component
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Initial check: local storage se user data load karein
    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        
        if (storedUser) {
            try {
                const userData = JSON.parse(storedUser);
                
                // CRITICAL FIX: User ko tabhi set karo jab uske paas token ho.
                // Bina token ke, user null hi rahega.
                if (userData && userData.token) {
                    setUser(userData);
                } else {
                    // Agar data corrupt hai ya token missing hai, toh clear kar dein.
                    localStorage.removeItem('user'); 
                }
            } catch (e) {
                // JSON parsing fail hone par clear kar dein.
                console.error("Error parsing user data:", e);
                localStorage.removeItem('user');
            }
        }
        
        // Sab kuch check hone ke baad hi loading ko false karo.
        setLoading(false); 
    }, []);

    // Login Function (Data ko localStorage mein save karega)
    const login = (userData) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    // Logout Function (User state aur localStorage clear karega)
    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    // Context Value
    const value = {
        user,
        loading,
        login,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {/* Jab tak loading ho, content hide rahega, jisse redirect smooth hoga */}
            {!loading && children} 
        </AuthContext.Provider>
    );
};