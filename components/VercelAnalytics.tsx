'use client'
import { Analytics } from '@vercel/analytics/next'

/**
 * Vercel Web Analytics (rendered only on Vercel) — cookieless, no PII, tracks page views and Web
 * Vitals only. Auto-detects the Vercel runtime and is a silent no-op on
 * any other host (local dev, other platforms), so no env-var gate needed.
 * Loaded ssr:false via GlobalClientComponents so it never runs server-side.
 */
export default function VercelAnalytics() {
  return process.env.NEXT_PUBLIC_ON_VERCEL ? <Analytics /> : null
}
