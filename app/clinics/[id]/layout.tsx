/**
 * S2 + D9 + #45 — Dynamic per-clinic metadata with personalised OG image
 *
 * Uses generateMetadata (server-side) to fetch the clinic name from our API
 * and generate a beautiful per-clinic OG image via /api/og.
 * This makes every shared clinic link show a preview:
 *   "Free care at [Clinic Name] — [City, State] — found on AXVO"
 */
import type { Metadata } from 'next'
import { lookupClinicById } from '@/lib/clinic-lookup'

const PUBLIC_BASE = process.env.NEXT_PUBLIC_APP_URL ?? 'https://www.axvohealth.com'

interface LayoutProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { id } = await params

  let clinicName     = 'Free Healthcare Clinic'
  let clinicCity     = ''
  let clinicState    = ''
  let clinicServices: string[] = []

  const clinic = await lookupClinicById(id)
  if (clinic) {
    clinicName     = clinic.name
    clinicCity     = clinic.city  ?? ''
    clinicState    = clinic.state ?? ''
    clinicServices = clinic.services ?? []
  }

  const location = [clinicCity, clinicState].filter(Boolean).join(', ')
  const title    = `${clinicName}${location ? ` — ${location}` : ''} — AXVO`
  const desc     = `Free or low-cost${clinicServices.length ? ` ${clinicServices.slice(0, 2).join(' & ')}` : ''} care at ${clinicName}${location ? ` in ${location}` : ''}. Found on AXVO — the free healthcare finder.`

  // Per-clinic OG image via /api/og edge function
  const ogImg = `${PUBLIC_BASE}/api/og?clinic=${encodeURIComponent(clinicName)}${location ? `&city=${encodeURIComponent(location)}` : ''}`

  return {
    title,
    description: desc,
    keywords: [
      'free clinic', 'free healthcare', clinicName, location, 'uninsured',
      'sliding scale', 'no insurance', 'FQHC',
    ].filter(Boolean),
    openGraph: {
      title,
      description: desc,
      type: 'website',
      images: [{ url: ogImg, width: 1200, height: 630, alt: `${clinicName} — Free care on AXVO` }],
    },
    twitter: {
      card: 'summary_large_image',
      site: '@axvohealth',
      title,
      description: desc,
      images: [ogImg],
    },
  }
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
