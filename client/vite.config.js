// client/vite.config.js (Cleaned for MUI)

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // 'css' block yahan se hata diya gaya hai
});