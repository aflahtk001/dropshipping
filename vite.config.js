import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Its .wasm file is found by relative URL, which pre-bundling would break.
  optimizeDeps: { exclude: ['@jsquash/webp'] },
})
