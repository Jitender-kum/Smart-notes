// client/src/main.jsx (Final Polished Version)

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css'; 
import { BrowserRouter } from 'react-router-dom';

// Zaroori Context Imports
import { AuthProvider } from './context/AuthContext.jsx'; 
import { NotesProvider } from './context/NotesContext.jsx'; // Naya Import

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      {/* 1. Sabse Pehle: AuthProvider (Kyunki NotesProvider ko user token chahiye) */}
      <AuthProvider> 
        {/* 2. Dusra: NotesProvider (Notes state ko manage karne ke liye) */}
        <NotesProvider>
          {/* 3. Sabse Last mein: App Component */}
          <App />
        </NotesProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);