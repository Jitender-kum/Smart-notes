import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Component Imports
import Layout from './components/Layout'; 
import LoginPage from './pages/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';

// Pages Imports
import Dashboard from './pages/Dashboard'; 
import NoteEditor from './pages/NoteEditor'; // Note Editor import karein

const NotFound = () => (
    <div style={{ padding: '32px', textAlign: 'center', color: 'yellow' }}>
        404 Not Found
    </div>
);

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        
        {/* Public Routes (Login/Register Pages) */}
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<LoginPage />} />
        
        {/* Protected Routes (Main Application Content) */}
        <Route element={<ProtectedRoute />}>
            {/* Index Route: Home page (Dashboard) */}
            <Route index element={<Dashboard />} /> 
            
            {/* Create New Note Route */}
            <Route path="new" element={<NoteEditor />} />
            
            {/* Edit Existing Note Route (Dynamic ID ke saath) */}
            <Route path="edit/:id" element={<NoteEditor />} />
        </Route>
      </Route>

      {/* Wildcard Route for 404 Pages */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
