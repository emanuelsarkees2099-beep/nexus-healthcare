import { MetadataRoute } from 'next'

const APP_URL = (process.env.NEXT_PUBLIC_APP_URL ?? 'https://www.axvohealth.com').replace(/\/$/, '')

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/', '/auth/callback', '/settings/'],
      },
      {
        // AI training / bulk scrapers: they send no visitors but crawl all
        // ~19k clinic pages, which costs server CPU on every page render.
        userAgent: ['GPTBot', 'ClaudeBot', 'CCBot', 'Bytespider', 'Amazonbot', 'meta-externalagent', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'anthropic-ai', 'cohere-ai'],
        disallow: '/',
      },
    ],
    // Two sitemaps: the ~30 static routes, and every individual clinic
    // detail page (18,900+ -- previously undiscoverable, see
    // app/sitemap-clinics.xml/route.ts for why this is a big deal).
    sitemap: [`${APP_URL}/sitemap.xml`, `${APP_URL}/sitemap-clinics.xml`],
  }
}
