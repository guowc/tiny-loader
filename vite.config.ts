import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Gallery site. BASE is set by the GitHub Pages workflow (/<repo>/).
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE ?? '/',
});
