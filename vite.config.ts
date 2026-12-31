import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Si le site est hébergé dans un sous-dossier (GitHub Pages par exemple),
// remplacer './' par '/nom-du-depot/'.
export default defineConfig({
  base: './',
  plugins: [react()],
});
