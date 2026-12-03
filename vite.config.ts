import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Библиотеки лежат отдельным файлом: при выкладке новой версии игры
        // он не меняется и остаётся в кэше браузера игрока.
        manualChunks(id) {
          if (
            /node_modules\/(react|react-dom|react-router|scheduler|@tanstack|zustand)\//.test(id)
          ) {
            return 'vendor'
          }
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
})
