import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@digitilius/tablelens': resolve(__dirname, 'src/index.ts'),
      '@digitilius/tablelens/style.css': resolve(__dirname, 'src/tablelens.css'),
    },
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'happy-dom',
    testTimeout: 60_000,
  },
})