import type { APIRoute } from 'astro';
import { FALLBACK_SITE_URL } from '../config/site';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL(FALLBACK_SITE_URL);
  const sitemap = new URL('sitemap-index.xml', base).href;
  const body = `User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
