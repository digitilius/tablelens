import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'

/** @type {import('astro').AstroUserConfig} */
export default defineConfig({
  site: 'https://tablelens.digitilius.online',
  output: 'static',
  integrations: [sitemap()],
  build: {
    inlineStylesheets: 'auto',
  },
})
