import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, 'src'),
      '@/components': resolve(import.meta.dirname, 'src/components'),
      '@/hooks': resolve(import.meta.dirname, 'src/hooks'),
      '@/types': resolve(import.meta.dirname, 'src/types'),
      '@/utils': resolve(import.meta.dirname, 'src/utils'),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
})