/**
 * AXVO — Centralized page metadata
 * Each route's layout.tsx imports from here to keep metadata DRY
 * and easy to update in one place.
 *
 * P5: All pages now use the dynamic /api/og edge function to generate
 * OG images with page-specific titles, subtitles, and accent colours.
 *
 * Pattern: layout.tsx does:
 *   export const metadata = PAGE_META.search
 *
 * SEO fix (2026-09): every entry's `alternates.canonical` was hardcoded to
 * BASE_URL (the bare homepage) -- confirmed live, every single inner page
 * (/search, /programs, /eligibility, all 30 of them) was telling Google its
 * canonical version was the homepage. That's a signal to consolidate/drop
 * the "duplicate" from the index in favor of the homepage -- meaning Google
 * had reason to treat the entire rest of the site as non-canonical
 * duplicates of `/`, not distinct pages worth ranking on their own. Added a
 * required `path` param so every page finally points to itself.
 */
import type { Metadata } from 'next'

const BASE_URL      = process.env.NEXT_PUBLIC_APP_URL ?? 'https://www.axvohealth.com'
const SITE_NAME     = 'AXVO'
const KEYWORDS_BASE = ['free healthcare', 'free clinic', 'uninsured', 'no insurance', 'healthcare access']

/**
 * Build a dynamic OG image URL via the /api/og edge function.
 * Params map to the route's GET handler in app/api/og/route.tsx.
 */
function ogUrl(params: Record<string, string>): string {
  const p = new URLSearchParams(params)
  return `${BASE_URL}/api/og?${p.toString()}`
}

function meta(
  title: string,
  description: string,
  /** The page's real route, e.g. '/search' -- becomes both the canonical URL and openGraph.url. */
  path: string,
  keywords: string[] = [],
  /** P5: page key used to build /api/og?page=... — defaults to generating from title */
  ogParams?: Record<string, string>,
): Metadata {
  const ogImageUrl = ogUrl(ogParams ?? { title, sub: description.slice(0, 90) })
  const url = `${BASE_URL}${path}`
  return {
    title:       `${title} — ${SITE_NAME}`,
    description,
    keywords:    [...KEYWORDS_BASE, ...keywords],
    openGraph: {
      title:       `${title} — ${SITE_NAME}`,
      description,
      url,
      siteName:    SITE_NAME,
      type:        'website',
      images:      [{ url: ogImageUrl, width: 1200, height: 630, alt: `${title} — ${SITE_NAME}` }],
    },
    twitter: {
      card:        'summary_large_image',
      title:       `${title} — ${SITE_NAME}`,
      description,
      images:      [ogImageUrl],
    },
    alternates: { canonical: url },
  }
}

export const PAGE_META = {
  /* ── Core search & discovery ─────────────────────────────────── */
  search: meta(
    'Find Free Clinics Near You',
    'Search thousands of free and sliding-scale clinics, community health centers, and federally qualified health centers near you — no insurance required.',
    '/search',
    ['find free clinic', 'community health center', 'FQHC', 'sliding scale'],
    { page: 'search' },
  ),

  medications: meta(
    'Medication Assistance Finder',
    'Where to find lower-cost prescriptions: manufacturer assistance programs, discount coupons, low-cost generics, and community health center pharmacies.',
    '/medications',
    ['medication assistance', 'patient assistance program', 'PAP', 'GoodRx', 'NeedyMeds', 'free medications', 'cheap medications', 'cheap prescriptions'],
    { page: 'medications' },
  ),

  eligibility: meta(
    'Check Your Healthcare Eligibility',
    'Answer five questions to see which coverage and assistance programs you may qualify for, based on your state, income, and household. Calculated in your browser.',
    '/eligibility',
    ['healthcare eligibility', 'Medicaid eligibility', 'qualify for free healthcare', 'income based healthcare'],
    { page: 'eligibility' },
  ),

  programs: meta(
    'How to Apply for Health Coverage',
    'Step-by-step guides to applying for Medicaid, CHIP, and Marketplace coverage, what to bring, and where to get help.',
    '/programs',
    ['Medicaid', 'CHIP', 'Ryan White', 'Hill-Burton', 'free healthcare programs', 'government assistance'],
    { page: 'programs' },
  ),

  triage: meta(
    'Symptom Guide',
    'Describe your symptoms and get guidance on what level of care to seek — matched to published clinical guidelines. Not a diagnosis. Free and private.',
    '/triage',
    ['symptom guide', 'symptom checker', 'what level of care', 'when to go to ER', 'urgent care'],
    { page: 'triage' },
  ),

  crisis: meta(
    'Crisis & Emergency Resources',
    'Immediate help for mental health crises, domestic violence, substance abuse, and medical emergencies. Call 988 for the Suicide & Crisis Lifeline.',
    '/crisis',
    ['mental health crisis', '988', 'suicide hotline', 'crisis resources', 'emergency help'],
    { page: 'crisis' },
  ),

  /* ── Content & tools ─────────────────────────────────────────── */
  pathways: meta(
    'Care Pathways — Know Your Options',
    'Explore guided care pathways for common health situations — find the right type of care at the right cost.',
    '/pathways',
    ['care pathways', 'healthcare options', 'care navigation', 'what type of care'],
    { page: 'pathways' },
  ),

  rights: meta(
    'Know Your Patient Rights',
    'Every patient has rights regardless of insurance status. Learn about EMTALA, the No Surprises Act, HIPAA, and how to dispute a medical bill.',
    '/rights',
    ['patient rights', 'EMTALA', 'hospital billing rights', 'HIPAA', 'informed consent'],
    { page: 'rights' },
  ),

  equity: meta(
    'Health Equity Resources',
    'Sourced data on gaps in U.S. health coverage by state and by race and ethnicity, plus the laws that shaped them.',
    '/equity',
    ['health equity', 'racial health disparities', 'language access', 'healthcare disparities'],
    { page: 'equity' },
  ),

  impact: meta(
    'Our Impact',
    'What AXVO does today and how it will report real, verifiable outcomes as it grows.',
    '/impact',
    ['healthcare impact', 'AXVO statistics', 'free clinic impact'],
    { page: 'impact' },
  ),

  /* ── Account & personal ──────────────────────────────────────── */
  dashboard: meta(
    'Your Dashboard',
    'Your personalized AXVO dashboard — saved clinics, active programs, and your health passport in one place.',
    '/dashboard',
    [],
    { title: 'Your AXVO Dashboard', sub: 'Saved clinics, programs, and your health journey.' },
  ),

  profile: meta(
    'Your Profile',
    'Manage your AXVO account details, notification preferences, and privacy settings.',
    '/dashboard/profile',
    [],
    { title: 'Your Profile', sub: 'Account settings and preferences.' },
  ),

  settingsProfile: meta(
    'Profile Settings',
    'Update your AXVO account details, contact information, and notification preferences.',
    '/settings/profile',
    [],
    { title: 'Profile Settings', sub: 'Your account details and preferences.' },
  ),

  settingsSecurity: meta(
    'Security Settings',
    'Manage your AXVO password, two-factor authentication, recovery codes, and active sessions.',
    '/settings/security',
    [],
    { title: 'Security Settings', sub: 'Password, two-factor auth, and sessions.' },
  ),

  passport: meta(
    'Health Passport',
    'Keep your allergies, medications, and conditions in one place on your device and print a summary for clinic visits.',
    '/passport',
    ['health records', 'medical passport', 'vaccination records', 'prescription history'],
    { title: 'Health Passport', sub: 'Your health summary, stored on your device.' },
  ),

  calendar: meta(
    'Health Calendar',
    'A preventive screening checklist based on your age and health history, with calendar reminders and places to get screenings at low cost.',
    '/calendar',
    ['health calendar', 'appointment reminder', 'health tracking'],
    { title: 'Preventive Care Checklist', sub: 'Recommended screenings for your age and history.' },
  ),

  /* ── Meta / info ─────────────────────────────────────────────── */
  about: meta(
    'About AXVO',
    'AXVO is a free tool connecting the 27 million uninsured people in the U.S. to federally-funded health centers, free clinics, and assistance programs.',
    '/about',
    ['about AXVO', 'who we are', 'AXVO mission', 'free healthcare mission'],
    { title: 'About AXVO', sub: 'Free healthcare, found in seconds. No insurance required.' },
  ),

  methodology: meta(
    'Our Data Methodology',
    'Where AXVO’s clinic data comes from, how results are scored and ordered, and the known limits of the approach.',
    '/methodology',
    ['data methodology', 'clinic data sources', 'HRSA data', 'NAFC data', 'data accuracy'],
    { title: 'Data Methodology', sub: 'Where 18,900+ clinic records come from.' },
  ),

  open: meta(
    'Open Roadmap',
    "AXVO is built in the open. See what we're working on, vote on features, and contribute to the mission.",
    '/open',
    ['open roadmap', 'product roadmap', 'feature requests', 'open source healthcare'],
    { title: 'Open Roadmap', sub: 'What we are building next — vote and contribute.' },
  ),

  outcomes: meta(
    'Health Outcomes Data',
    'Tell us whether the care you found through AXVO worked out. Reports help correct and improve clinic listings.',
    '/outcomes',
    ['health outcomes', 'FQHC outcomes', 'free clinic data', 'patient results'],
    { title: 'Health Outcomes', sub: 'Report how your visit went.' },
  ),

  // NOTE: not currently imported by any layout.tsx (dead entry, kept for
  // when/if an /equity report sub-page exists) -- given its own path so it
  // doesn't silently collide with `equity` above if it's ever wired up.
  equity2: meta(
    'Equity Report',
    'Data and analysis on healthcare access gaps across race, income, geography, and immigration status.',
    '/equity/report',
    ['health equity report', 'healthcare data', 'access gap'],
    { title: 'Equity Report', sub: 'Healthcare access gaps — race, income, geography, status.' },
  ),

  editorial: meta(
    'Healthcare News & Guides',
    'Writing on health care access and policy by AXVO’s founder, plus interviews with people working on the problem.',
    '/editorial',
    ['healthcare news', 'healthcare policy', 'health guides', 'uninsured tips'],
    { title: 'Healthcare Guides', sub: 'Evidence-based guides for the uninsured.' },
  ),

  telehealth: meta(
    'Telehealth Options',
    'Phone and video care options that accept uninsured and low-income patients, including community health centers with sliding-scale fees.',
    '/telehealth',
    ['free telehealth', 'online doctor', 'virtual visit', 'telemedicine free'],
    { title: 'Telehealth Options', sub: 'Phone and video care for uninsured patients.' },
  ),

  advocacy: meta(
    'Advocacy — Make Your Voice Heard',
    'How to contact your representatives, and the health policy issues that affect uninsured and low-income patients right now.',
    '/advocacy',
    ['healthcare advocacy', 'contact congress', 'healthcare legislation', 'patient rights advocacy'],
    { title: 'Healthcare Advocacy', sub: 'Contact your representatives. Track legislation.' },
  ),

  chw: meta(
    'Community Health Workers',
    'Find health centers and nonprofits with community health worker programs that can help you navigate care and enrollment, often in your language.',
    '/chw',
    ['community health worker', 'CHW', 'promotora', 'health navigator', 'patient advocate'],
    { title: 'Community Health Workers', sub: 'Programs that help you navigate care.' },
  ),

  stories: meta(
    'Share Your Story',
    'Share your experience navigating healthcare without insurance. Your story can help others in the same situation find care.',
    '/stories',
    ['share healthcare story', 'patient experience', 'uninsured story'],
    { title: 'Share Your Story', sub: 'Your experience can help others find care.' },
  ),

  login: meta(
    'Sign In',
    'Sign in to your AXVO account to access your saved clinics, submissions, and health passport.',
    '/login',
    [],
    { title: 'Sign In to AXVO', sub: 'Access your saved clinics and health journey.' },
  ),

  signup: meta(
    'Create Your Free Account',
    'Join AXVO to save clinics, track programs, share your story, and get personalized healthcare guidance. Always free.',
    '/signup',
    ['create account', 'sign up', 'free account'],
    { title: 'Create Your Free Account', sub: 'Save clinics, track programs, share your story.' },
  ),

  forgotPassword: meta(
    'Reset Your Password',
    "Reset your AXVO account password. We'll send a reset link to your email address.",
    '/forgot-password',
    [],
    { title: 'Reset Password', sub: 'We will send a reset link to your email.' },
  ),

  resetPassword: meta(
    'Set a New Password',
    'Create a new, secure password to regain access to your AXVO account.',
    '/reset-password',
    [],
    { title: 'Set New Password', sub: 'Choose a strong password for your account.' },
  ),

  verifyEmail: meta(
    'Verify Your Email',
    'Check your inbox to confirm your AXVO account email address.',
    '/verify-email',
    [],
    { title: 'Verify Email', sub: 'One click and you are all set.' },
  ),

  onboarding: meta(
    'Get Started with AXVO',
    'Tell us a little about yourself so we can find the right free healthcare resources for you.',
    '/onboarding',
    ['get started', 'healthcare onboarding', 'personalized care'],
    { title: 'Get Started', sub: 'Find the right care for your situation.' },
  ),

  verify: meta(
    'Verify Your Information',
    'Verify your identity or healthcare information to access additional AXVO features.',
    '/verify',
    [],
    { title: 'Verify', sub: 'Confirm your information to continue.' },
  ),
} as const
