import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // The generated squad database is big and changes rarely: keep it in its own cacheable chunk.
        manualChunks: (id) => (id.includes('/src/data/players.gen') ? 'squads' : id.includes('/src/data/') ? 'data' : undefined),
      },
    },
  },
})
