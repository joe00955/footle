import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // The generated squad database (~5,000 players) is big but changes rarely.
    chunkSizeWarningLimit: 1800,
    rolldownOptions: {
      output: {
        // Keep the squad database and the curated data in their own long-cached chunks.
        advancedChunks: {
          groups: [
            { name: 'squads', test: /src[\\/]data[\\/]players\.gen/, priority: 2 },
            { name: 'data', test: /src[\\/]data[\\/]/, priority: 1 },
          ],
        },
      },
    },
  },
})
