// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Stage 1 (prototype): GitHub Pages project site — all internal links/assets must
// respect `base`. Stage 2 (production): site becomes https://fullcarroman.com and
// base is removed (see projects/full-car-roman/BRIEF.md §Deploy).
export default defineConfig({
  site: 'https://jimjabid.github.io',
  base: '/full-car-roman',
  integrations: [react(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
