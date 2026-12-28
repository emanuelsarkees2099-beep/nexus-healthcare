/**
 * Base URL for server code calling this app's own API routes.
 *
 * NEXT_PUBLIC_APP_URL is the public domain, which may not point at the server
 * that is running (e.g. a Render preview before the domain is moved). Render
 * sets RENDER_EXTERNAL_URL to the service's own address.
 */
export const INTERNAL_BASE_URL = (
  process.env.RENDER_EXTERNAL_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  'https://www.axvohealth.com'
).replace(/\/$/, '')
