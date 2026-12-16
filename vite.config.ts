import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

const page = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  // Rutas relativas: GitHub Pages sirve la app en una subcarpeta (/transferencias/).
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      // Dos páginas: la app (index.html) y «copiar» (c/index.html), la que abre el QR.
      input: { main: page('index.html'), copiar: page('c/index.html') },
    },
  },
});
