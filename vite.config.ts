/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/Inmobi-Design-Task/',
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/logic/**/*.test.ts'],
  },
})
