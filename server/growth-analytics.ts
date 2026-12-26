import type { Database } from 'bun:sqlite'
import { browserFamily } from './analytics'
import { config } from './config'
import { db } from './db'
import { finderPath } from './site/finder-copy'
import { listSitemapEntries } from './site/router'

const CHANNELS: Readonly<Record<string, string>> = {
  google: 'search', bing: 'search', duckduckgo: 'search', baidu: 'search', brave: 'search',
  chatgpt: 'ai', perplexity: 'ai', claude: 'ai', gemini: 'ai', copilot: 'ai',
  github: 'referral', watchdeep: 'referral', other_referral: 'referral', direct_unknown: 'direct_unknown',
}
const CAMPAIGNS = new Set(['citeduo_readme', 'citation_chaining_worksheet', 'verified_cases_launch', 'library_guides_20261226'])
const MARKETING_CLICKS = new Set(['example_open', 'workspace_open', 'github_outbound', 'star_cta_click'])
const APP_MILESTONES = new Set([
  'demo_start', 'relation_analysis_started', 'relation_analysis_success', 'relation_analysis_no_path',
  'relation_analysis_failed', 'new_paper_opened', 'github_outbound', 'star_cta_click',
])
const FINDER_MILESTONES = new Set(['relation_analysis_started', 'relation_analysis_success', 'relation_analysis_no_path', 'relation_analysis_failed'])
const PATH_KINDS = new Set(['same_paper', 'direct', 'citation_path', 'coupling', 'co_citation', 'semantic_bridge'])
const NO_PATH_KINDS = new Set(['searched', 'bounded', 'upstream_unavailable'])
const FAILURE_KINDS = new Set(['rate_limited', 'timeout', 'upstream_unavailable', 'other'])
const WORKSPACE_ENTRIES = new Set(['example', 'other'])
let sitePaths: Map<string, string> | undefined
let warnOnce = false
const lastPruned = new WeakMap<Database, number>()

function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null
}

function page(value: unknown) {
  const row = object(value)
  if (!row || typeof row.path !== 'string' || typeof row.surface !== 'string' || typeof row.locale !== 'string') return null
  const { path, surface, locale } = row
  if (surface === 'workspace') {
    return locale === 'unknown' && (path === '/papers/' || path === '/papers/read') ? { path, surface, locale } : null
  }
  sitePaths ??= new Map(['en', 'zh'].flatMap((lang) =>
    listSitemapEntries(lang as 'en' | 'zh').map(({ loc }) => [new URL(loc).pathname, lang] as const)))
  const expectedSurface = path === '/' || path === '/zh/' ? 'home' : 'content'
  return surface === expectedSurface && sitePaths.get(path) === locale ? { path, surface, locale } : null
}

export function analyticsOptedOut(req: Request): boolean {
  return req.headers.get('sec-gpc') === '1' || req.headers.get('dnt') === '1'
}

/** Only classified, first-party browser milestones; never link them to the quota cookie. */
export function recordGrowthEvent(req: Request, event: unknown, raw: unknown, rawDetail: unknown, database: Database = db): boolean {
  if (!config.analytics.enabled || analyticsOptedOut(req) || req.headers.get('sec-fetch-site') === 'cross-site') return false
  const ua = req.headers.get('user-agent')
  if (!ua || browserFamily(ua) === 'Bot') return false
  const payload = object(raw)
  const current = page(payload)
  const session = object(payload?.session)
  const first = object(session?.first)
  const landing = page(first)
  const id = session?.id
  const source = first?.source
  if (!current || !landing || typeof id !== 'string' || !/^[a-f0-9]{32}$/.test(id) ||
    typeof source !== 'string' || !Object.prototype.hasOwnProperty.call(CHANNELS, source)) return false
  if (typeof event !== 'string') return false
  const name = event === 'landing_view' && current.surface === 'home' ? 'page_view' : event
  const allowedEvents = current.surface === 'workspace' ? APP_MILESTONES : MARKETING_CLICKS
  const onFinder = current.surface === 'content' && (current.path === finderPath('en') || current.path === finderPath('zh'))
  if (name !== 'page_view' && !allowedEvents.has(name) && !(onFinder && FINDER_MILESTONES.has(name))) return false
  const kind = typeof rawDetail === 'string' ? rawDetail : ''
  const hasSafeDetail = (name === 'relation_analysis_success' && PATH_KINDS.has(kind)) ||
    (name === 'relation_analysis_failed' && FAILURE_KINDS.has(kind)) ||
    (name === 'relation_analysis_no_path' && NO_PATH_KINDS.has(kind)) ||
    (name === 'demo_start' && WORKSPACE_ENTRIES.has(kind))
  const detail = hasSafeDetail ? kind : ''
  const campaign = typeof first?.campaign === 'string' && CAMPAIGNS.has(first.campaign) ? first.campaign : null

  try {
    database.transaction(() => {
      database.run(`insert or ignore into growth_sessions (id, landing_path, landing_surface, locale, channel, source, campaign)
        values (?, ?, ?, ?, ?, ?, ?)`, [id, landing.path, landing.surface, landing.locale, CHANNELS[source], source, campaign])
      database.run(`insert or ignore into growth_events (session_id, event, path, surface, locale, detail)
        select id, ?, ?, ?, ?, ? from growth_sessions where id = ? and started_at > datetime('now', '-4 hours')`,
      [name, current.path, current.surface, current.locale, detail, id])
      const last = lastPruned.get(database)
      const now = Date.now()
      if (last == null || now - last > 24 * 60 * 60_000) {
        database.run("delete from growth_sessions where started_at < datetime('now', '-90 days')")
        lastPruned.set(database, now)
      }
    })()
    return true
  } catch (error) {
    if (!warnOnce) {
      warnOnce = true
      console.warn('[growth analytics] failed to record event:', error instanceof Error ? error.message : String(error))
    }
    return false
  }
}
