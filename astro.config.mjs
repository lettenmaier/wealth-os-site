import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

function resolveSiteOrigin() {
  const rawOrigin = process.env.SITE_ORIGIN?.trim();
  if (!rawOrigin) {
    if (process.env.CF_PAGES) {
      throw new Error(
        'SITE_ORIGIN environment variable is required when CF_PAGES is set.'
      );
    }
    return 'http://localhost:4321';
  }

  let parsed;
  try {
    parsed = new URL(rawOrigin);
  } catch {
    throw new Error(
      `Invalid SITE_ORIGIN "${rawOrigin}": expected a valid bare https: origin.`
    );
  }

  if (
    parsed.protocol !== 'https:' ||
    parsed.username !== '' ||
    parsed.password !== '' ||
    parsed.pathname !== '/' ||
    parsed.search !== '' ||
    parsed.hash !== '' ||
    rawOrigin !== parsed.origin
  ) {
    throw new Error(
      `Invalid SITE_ORIGIN "${rawOrigin}": expected a bare https: origin (e.g. https://example.com).`
    );
  }

  return parsed.origin;
}

export default defineConfig({
  site: resolveSiteOrigin(),
  output: 'static',
  trailingSlash: 'never',
  build: {
    format: 'file',
  },
  markdown: {
    syntaxHighlight: false,
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
