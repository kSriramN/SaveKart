import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves the checked-in HTML. Vite always builds from source.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'savekart-source-entry',
      transformIndexHtml: {
        order: 'pre',
        handler(html) {
          return html.replace(/<!-- app:start -->[\s\S]*?<!-- app:end -->/,
            '<script type="module" src="/src/main.jsx"></script>')
        },
      },
    },
  ],
})
