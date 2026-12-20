// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://kenethruizgtz.github.io',
  integrations: [sitemap()],
  trailingSlash: 'always',
});
