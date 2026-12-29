/**
 * Clinic detail page. Rendered on the server so the clinic's details are in the
 * HTML, and a missing clinic returns a real 404 (see not-found.tsx).
 */
import { notFound } from 'next/navigation'
import { lookupClinicById } from '@/lib/clinic-lookup'
import ClinicDetailClient from './ClinicDetailClient'
import type { Clinic } from '@/app/api/clinics/route'

// Clinic listings change rarely, so cache each page for 30 days.
export const revalidate = 2592000

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function ClinicDetailPage({ params }: PageProps) {
  const { id } = await params
  const clinic = await lookupClinicById(id)
  if (!clinic) notFound()
  return <ClinicDetailClient clinic={clinic} />
}
