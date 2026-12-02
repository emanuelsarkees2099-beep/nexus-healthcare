import { createServerClient } from '@supabase/ssr'
import { NextRequest, NextResponse } from 'next/server'

// /passport, /calendar, /medications, /triage, /chw were gated here even
// though every one of them is a static, no-login-required informational
// page (demo content or hardcoded reference data -- confirmed none of them
// read `user`/`supabase` at all) that's also deliberately listed in
// app/sitemap.ts with real SEO metadata and keywords. The gate meant
// Googlebot got a 307 -> /login on every visit and could never see the
// content -- confirmed live via Search Console's "Page with redirect"
// report. /medications in particular carries the "cheap medications" /
// "cheap prescriptions" keywords added specifically to rank for that
// exact search, which was therefore never indexable at all.
const PROTECTED_PATHS = [
  '/dashboard',
  '/patient',
  '/admin',
  '/settings',
  '/bookmarks',
]

const AUTH_PATHS = ['/login', '/signup']

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Always call getUser() — this also refreshes the session cookie when needed
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  const isProtected = PROTECTED_PATHS.some(p => pathname === p || pathname.startsWith(p + '/'))
  const isAuthPage  = AUTH_PATHS.some(p => pathname === p || pathname.startsWith(p + '/'))

  // Unauthenticated access to protected route → redirect to /login?next=<path>
  if (isProtected && !user) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/login'
    loginUrl.searchParams.set('next', pathname)
    return NextResponse.redirect(loginUrl)
  }

  if (user) {
    const role = (user.app_metadata?.user_type ?? '') as string

    // Admin-only routes
    if ((pathname === '/admin' || pathname.startsWith('/admin/')) &&
        role !== 'admin' && role !== 'super_admin') {
      const url = request.nextUrl.clone()
      url.pathname = '/dashboard'
      return NextResponse.redirect(url)
    }

    // Authenticated users don't need auth pages — redirect to ?next or dashboard
    if (isAuthPage) {
      const next = request.nextUrl.searchParams.get('next') ?? '/dashboard'
      const url = request.nextUrl.clone()
      url.pathname = next.startsWith('/') ? next : '/dashboard'
      url.search = ''
      return NextResponse.redirect(url)
    }
  }

  return response
}

// Only run on routes that depend on the session. Running the Supabase
// session check on every page and API request (including bot crawls of
// ~19k clinic pages) used up Vercel's Fluid Active CPU allowance. The
// browser client refreshes session cookies on its own elsewhere.
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/patient/:path*',
    '/admin/:path*',
    '/settings/:path*',
    '/bookmarks/:path*',
    '/login',
    '/signup',
  ],
}
