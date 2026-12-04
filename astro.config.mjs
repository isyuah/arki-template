import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { markdownKatex } from './src/lib/markdown-katex.ts';

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://arki.example',
  i18n: {
    defaultLocale: 'zh',
    locales: ['zh', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [mdx(), sitemap()],
  vite: {
    build: {
      // Mermaid is an optional client chunk, loaded only on pages with diagrams.
      chunkSizeWarningLimit: 1600,
    },
  },
  markdown: {
    processor: satteri({
      features: { math: true },
      hastPlugins: [markdownKatex],
    }),
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      defaultColor: false,
      wrap: false,
    },
  },
});
