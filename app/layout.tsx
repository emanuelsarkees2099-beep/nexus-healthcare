import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { SpeedInsights } from '@vercel/speed-insights/next'
import LanguageSelector from '@/components/LanguageSelector'
import SettingsSidebar from '@/components/SettingsSidebar'
import GlobalClientComponents from '@/components/GlobalClientComponents'
import { I18nProvider } from '@/components/I18nContext'
import JsonLd, { WEB_APP_SCHEMA, ORG_SCHEMA } from '@/components/JsonLd'
import { AuthProvider } from '@/contexts/AuthContext'
import { IdleTimeout } from '@/components/IdleTimeout'

/* ── Font subsetting (#32): latin-only, swap, no fallback shift ─── */
// Weights trimmed to exactly what the design system uses (globals.css comment):
// 400 → body copy, 700 → section titles, 800 → hero-only heads
// Previously loaded 7 weights (200–800); saving ~4 font file requests.
const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['400', '700', '800'],
  variable: '--font-display',
  display: 'swap',
  adjustFontFallback: false,
})

// Inter Variable: full 100–900 weight axis from a single font file.
// Removes the need for separate static-weight font requests.
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  adjustFontFallback: false,
})


// JetBrains Mono: 400 + 500 only — used for badges, distances, code labels.
// 600 weight removed, saving one font file.
const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
  adjustFontFallback: false,
})

const ROOT_BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://www.axvohealth.com'

export const metadata: Metadata = {
  title: 'AXVO — Find free and low-cost health care',
  description:
    'AXVO finds free clinics, sliding-scale care, and hidden programs for the 27 million uninsured Americans who deserve better.',
  keywords: ['free healthcare', 'free clinic', 'uninsured', 'healthcare access', 'AXVO'],
  manifest: '/manifest.json',
  // The homepage (app/page.tsx) has no metadata/generateMetadata of its own,
  // so this root object is what actually renders for '/' -- the earlier
  // canonical-URL fix (lib/page-metadata.ts) only covers routes with their
  // own nested layout.tsx, which never included the homepage itself. Without
  // this, the single most important page on the site was shipping with no
  // <link rel="canonical"> at all.
  alternates: { canonical: ROOT_BASE_URL },
  openGraph: {
    title: 'AXVO — Find free and low-cost health care',
    description: 'Find free clinics, sliding-scale care, and eligibility programs near you. No insurance required.',
    siteName: 'AXVO',
    type: 'website',
    url: ROOT_BASE_URL,
    // D9: dynamic OG image via @vercel/og edge function
    images: [{ url: `${process.env.NEXT_PUBLIC_APP_URL ?? 'https://www.axvohealth.com'}/api/og`, width: 1200, height: 630, alt: 'AXVO — Find free and low-cost health care' }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@axvohealth',
    creator: '@axvohealth',
    title: 'AXVO — Find free and low-cost health care',
    description: 'Find free clinics, sliding-scale care, and eligibility programs near you. No insurance required.',
    images: [`${process.env.NEXT_PUBLIC_APP_URL ?? 'https://www.axvohealth.com'}/api/og`],
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)',  color: '#050B16' },
    { media: '(prefers-color-scheme: light)', color: '#050B16' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${inter.variable} ${mono.variable}`}
    >
      <head>
        {/* Google Analytics (GA4) — only loaded after the visitor clicks
            Accept on the cookie banner (components/CookieConsent.tsx). */}
        <Script id="ga4-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.axvoLoadAnalytics = function () {
  if (window.__axvoGA) return;
  window.__axvoGA = true;
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=G-D5ME9L70ZN';
  document.head.appendChild(s);
  gtag('js', new Date());
  gtag('config', 'G-D5ME9L70ZN');
};
try { if (localStorage.getItem('axvo_cookie_consent') === 'accepted') window.axvoLoadAnalytics(); } catch (e) {}`}
        </Script>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        {/* PWA: iOS standalone mode — no Safari chrome when launched from home screen */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="AXVO" />
        {/* Android: hide browser address bar when scrolling */}
        <meta name="mobile-web-app-capable" content="yes" />

        {/* P7 — Preconnect + preload for Google Fonts CDN */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="manifest" href="/manifest.json" />
        {/* Apple touch icon is auto-generated by app/apple-icon.tsx */}
        {/* S5 — hreflang for multi-language support.
            Was advertising 9 language variants (es, zh, fr, ar, pt, hi, ru,
            ko, vi) -- but lib/i18n.ts only has real translations for es, zh,
            and vi; the other 6 silently fall back to English. Advertising a
            hreflang alternate for a page that's actually just English is
            exactly the kind of inconsistency Search Console flags, and
            sends non-English searchers to a page that doesn't match what
            they were promised. Trimmed to the 3 that are actually
            translated (plus en/x-default). */}
        {(() => {
          const base = process.env.NEXT_PUBLIC_APP_URL ?? 'https://www.axvohealth.com'
          const langs = ['es', 'zh', 'vi']
          return (<>
            <link rel="alternate" hrefLang="x-default" href={`${base}/`} />
            <link rel="alternate" hrefLang="en" href={`${base}/`} />
            {langs.map(l => <link key={l} rel="alternate" hrefLang={l} href={`${base}/?lang=${l}`} />)}
          </>)
        })()}
        {/* 5.9 — Structured Data */}
        <JsonLd schema={WEB_APP_SCHEMA} id="schema-webapp" />
        <JsonLd schema={ORG_SCHEMA} id="schema-org" />
      </head>
      <body suppressHydrationWarning>
        <AuthProvider>
          <I18nProvider>
            {children}
            <GlobalClientComponents />
            <LanguageSelector />
            <SettingsSidebar />
            <IdleTimeout />
            {process.env.NEXT_PUBLIC_ON_VERCEL && <SpeedInsights />}
          </I18nProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
