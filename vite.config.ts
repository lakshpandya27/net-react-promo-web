import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  build: { rolldownOptions: { input: ['index.html', 'docs.html', 'playground.html'] } },
  plugins: [react(), tailwindcss()],
})
