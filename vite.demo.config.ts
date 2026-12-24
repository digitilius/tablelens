import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  root: resolve(__dirname, 'demos/showcase'),
  base: './',
  publicDir: false,
  resolve: {
    alias: [
      {
        find: '@digitilius/tablelens/style.css',
        replacement: resolve(__dirname, 'src/tablelens.css'),
      },
      {
        find: '@digitilius/tablelens',
        replacement: resolve(__dirname, 'src/index.ts'),
      },
    ],
  },
  build: {
    outDir: resolve(__dirname, 'demos/showcase/dist'),
    emptyOutDir: true,
    assetsDir: 'assets',
  },
})
