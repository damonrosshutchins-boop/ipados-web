import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// VITE_BASE is set to /ipados-web/ by the GitHub Pages workflow.
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react()],
  server: { host: '127.0.0.1', port: 5180 },
});
