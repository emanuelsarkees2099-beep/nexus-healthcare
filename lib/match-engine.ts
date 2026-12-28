/**
 * AXVO Match Engine — Phase 2.1
 *
 * Pure, deterministic scoring function. No API calls.
 * Weights: distance 50 · services 40 · coverage 10. Language and wait
 * times are not scored because the clinic data does not include them.
 *
 * The breakdown is intentionally visible in the UI so users can see *why*
 * a clinic ranked highly — important for healthcare trust.
 */

import type { Clinic } from '@/components/search/ClinicCard'

// ─── Input / output types ─────────────────────────────────────────────────────

export interface MatchInput {
  needs: string[]     // specialty keys: 'primary' | 'mental' | 'dental' | 'vision' | 'womens' | 'pediatrics'
  language: string    // '' | 'english' | 'spanish' | 'chinese' | 'arabic' | 'tagalog' | 'other'
  insurance: string   // '' | 'none' | 'medicaid' | 'chip' | 'aca' | 'private'
}

export interface MatchScore {
  total: number            // 0–100
  breakdown: {
    distance: number       // 0–50
    needs: number          // 0–40
    coverage: number       // 0–10
  }
  tier: 'excellent' | 'good' | 'fair' | 'low'
  label: string
  color: string
}

// ─── Internal pattern maps ────────────────────────────────────────────────────

const NEED_PATTERNS: Record<string, RegExp> = {
  primary:    /primary|family|general|internal\s*med|health\s*(center|clinic)/i,
  mental:     /mental|psych|behav|counsel|therapy|substance|addiction/i,
  dental:     /dental|dentist|orthodont/i,
  womens:     /women|maternal|ob.?gyn|gynec|reproductive|midwife/i,
  pediatrics: /pediatric|children|child|infant/i,
  vision:     /vision|eye\s*care|optic|optom|ophth/i,
}

// ─── Scoring ──────────────────────────────────────────────────────────────────

export function computeMatchScore(clinic: Clinic, input: MatchInput): MatchScore {
  // ── Distance (50 pts) ───────────────────────────────────────────────────────
  const dist = parseFloat(String(clinic.distance)) || 99
  const distScore =
    dist <= 1  ? 50 :
    dist <= 2  ? 44 :
    dist <= 5  ? 35 :
    dist <= 10 ? 25 :
    dist <= 25 ? 15 : 6

  // ── Services match (40 pts) ─────────────────────────────────────────────────
  let needsScore: number
  if (input.needs.length === 0) {
    needsScore = 20  // no preference → partial credit
  } else {
    const text = (clinic.services ?? []).join(' ') + ' ' + clinic.name
    const matched = input.needs.filter(n => NEED_PATTERNS[n]?.test(text))
    needsScore = Math.min(40, Math.round((matched.length / input.needs.length) * 40))
    // FQHCs are general-purpose — give them baseline credit for any need
    if (needsScore === 0 && clinic.type === 'FQHC') needsScore = 12
  }

  // ── Coverage fit (10 pts) ───────────────────────────────────────────────────
  // Uninsured users are steered toward free/sliding-scale clinics
  let coverageScore = 0
  if (input.insurance === 'none' || !input.insurance) {
    if (clinic.free || clinic.sliding_scale) coverageScore = 10
  } else if (input.insurance === 'medicaid' || input.insurance === 'chip') {
    if (clinic.type === 'FQHC') coverageScore = 10  // health centers accept Medicaid
  }

  const total = Math.min(100, distScore + needsScore + coverageScore)

  const tier: MatchScore['tier'] =
    total >= 80 ? 'excellent' :
    total >= 60 ? 'good' :
    total >= 40 ? 'fair' : 'low'

  const TIER_META: Record<MatchScore['tier'], { label: string; color: string }> = {
    excellent: { label: 'Excellent match', color: '#34D399' },
    good:      { label: 'Good match',      color: '#60A5FA' },
    fair:      { label: 'Fair match',      color: '#F59E0B' },
    low:       { label: 'Low match',       color: 'rgba(255,255,255,0.3)' },
  }

  return {
    total,
    breakdown: { distance: distScore, needs: needsScore, coverage: coverageScore },
    tier,
    ...TIER_META[tier],
  }
}

// ─── Sort helper ──────────────────────────────────────────────────────────────

export function sortByMatchScore(clinics: Clinic[], input: MatchInput): Array<Clinic & { _matchScore: MatchScore }> {
  return clinics
    .map(c => ({ ...c, _matchScore: computeMatchScore(c, input) }))
    .sort((a, b) => b._matchScore.total - a._matchScore.total)
}
