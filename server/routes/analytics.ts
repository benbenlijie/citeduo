import { json, readJson } from '../errors'
import { CLIENT_CONVERSION_EVENTS, recordClientEvent, recordPageView } from '../analytics'
import { analyticsOptedOut, recordGrowthEvent } from '../growth-analytics'

const NO_STORE = { 'Cache-Control': 'no-store' }
const accepted = () => new Response(null, { status: 204, headers: NO_STORE })

/**
 * `POST /api/analytics/pageview` — the SPA calls this on every client-side
 * route change because those navigations never hit the server's static file
 * handler. The body is tiny ({ path, referrer }); all sanitising happens in
 * `recordPageView`.
 */
export async function analyticsPageViewRoute(req: Request): Promise<Response> {
  if (analyticsOptedOut(req)) return accepted()
  const body = await readJson<{ path?: unknown; referrer?: unknown; growth?: unknown }>(req)
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: { code: 'VALIDATION_FAILED' } }, 400)
  recordPageView(req, body)
  if (body.growth) recordGrowthEvent(req, 'page_view', body.growth, undefined)
  return accepted()
}

/**
 * `POST /api/analytics/event` — records privacy-safe activation and conversion
 * milestones (`landing_view`, `example_open`, `demo_start`,
 * `relation_analysis_success`, `new_paper_opened`, `star_cta_click`, etc.).
 * Rejects unknown event names with 400 and never stores search terms or tokens.
 */
export async function analyticsEventRoute(req: Request): Promise<Response> {
  if (analyticsOptedOut(req)) return accepted()
  const body = await readJson<{
    event?: unknown
    path?: unknown
    referrer?: unknown
    paperId?: unknown
    meta?: { kind?: unknown }
    growth?: unknown
    growthDetail?: unknown
  }>(req)
  if (!body || !(CLIENT_CONVERSION_EVENTS as readonly unknown[]).includes(body.event)) {
    return json({ error: { code: 'VALIDATION_FAILED', message: 'unsupported analytics event' } }, 400)
  }
  recordClientEvent(req, body)
  if (body.growth) recordGrowthEvent(req, body.event, body.growth, body.growthDetail ?? body.meta?.kind)
  return accepted()
}
