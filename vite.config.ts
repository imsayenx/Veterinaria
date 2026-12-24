import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  optimizeDeps: { include: ['pdf-lib', '@pdf-lib/fontkit', 'jsqr'] },
  plugins: [react(), tailwindcss()],
})
