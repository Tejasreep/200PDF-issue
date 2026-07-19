import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      // Windows often locks PDFs when open in a viewer; avoid crashing Vite.
      ignored: ['**/public/**/*.pdf', '**/*.pdf'],
    },
  },
})
