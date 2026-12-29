/**
 * One clinic by ID, read straight from the database. Clinic pages call this
 * directly so the server never has to make HTTP requests to itself.
 */
import { cache } from 'react'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Clinic } from '@/app/api/clinics/route'

const sbUrl     = process.env.NEXT_PUBLIC_SUPABASE_URL      ?? ''
const sbAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''
// One shared client: a new one per request piles up in memory.
let client: SupabaseClient | null = null
const getSupabaseClient = () => (client ??= createClient(sbUrl, sbAnonKey, { auth: { persistSession: false, autoRefreshToken: false } }))

export const lookupClinicById = cache(async function lookupClinicById(id: string): Promise<Clinic | null> {
  if (!sbUrl) return null
  try {
    // 1. Get base clinic from cache
    const { data: cacheRow } = await getSupabaseClient()
      .from('clinic_cache')
      .select('clinic_data, source')
      .eq('clinic_id', id)
      .single()

    if (!cacheRow?.clinic_data) return null
    const clinic = cacheRow.clinic_data as Clinic

    // 2. Merge any admin-approved overrides (cal_link, corrected hours, etc.)
    const { data: override } = await getSupabaseClient()
      .from('clinic_overrides')
      .select('cal_link, phone, hours')
      .eq('clinic_id', id)
      .single()

    if (override) {
      if (override.cal_link) clinic.cal_link = override.cal_link
      if (override.phone)    clinic.phone    = override.phone
      if (override.hours)    clinic.hours    = override.hours
    }

    return clinic
  } catch {
    return null
  }
})
