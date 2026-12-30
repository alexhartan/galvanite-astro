import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const base = process.env.SITE_BASE ?? '/';
const internalPages = {
  name: 'internal-pages',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command !== 'dev' && base === '/') return;
      for (const page of ['lab', 'sandbox'])
        injectRoute({
          pattern: `/${page}`,
          entrypoint: `./src/internal/${page}.astro`,
        });
    },
  },
};

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://www.galvanite.io',
  base,
  output: 'static',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  prefetch: { defaultStrategy: 'hover' },
  integrations: [
    internalPages,
    sitemap({
      filter: (page) => !page.includes('/lab/') && !page.includes('/sandbox/'),
    }),
  ],
  vite: { plugins: [tailwindcss()] },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'DM Sans',
      cssVariable: '--font-dm-sans',
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/dm-sans-latin-wght-normal.woff2'],
            weight: '100 1000',
            style: 'normal',
            display: 'swap',
            unicodeRange: [
              'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
            ],
          },
          {
            src: ['./src/assets/fonts/dm-sans-latin-ext-wght-normal.woff2'],
            weight: '100 1000',
            style: 'normal',
            display: 'swap',
            unicodeRange: [
              'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
            ],
          },
        ],
      },
    },
  ],
});
