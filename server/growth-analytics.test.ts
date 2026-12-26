import { describe, expect, test } from 'bun:test'
import { openDb } from './db'
import { recordGrowthEvent } from './growth-analytics'
import { handlePublicSiteRequest } from './site/router'
import { growthContext } from '../academic-paper-explorer/src/lib/growth'

const guide = '/guides/how-to-check-if-two-papers-are-related'
const sourcePage = { path: guide, surface: 'content', locale: 'en' }
const appPage = { path: '/papers/', surface: 'workspace', locale: 'unknown' }
const id = 'a'.repeat(32)
const request = (headers: Record<string, string> = {}) => new Request('https://citeduo.com/api/analytics/event', {
  method: 'POST', headers: { 'user-agent': 'Mozilla/5.0 Chrome/155.0', ...headers },
})
const envelope = (page: typeof sourcePage, sessionId: string = id) => ({
  ...page, session: { id: sessionId, first: { ...sourcePage, source: 'chatgpt', campaign: 'citeduo_readme' } },
})

function browserGlobals() {
  const store = new Map<string, string>()
  const sessionStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  }
  const navigator = { globalPrivacyControl: false, doNotTrack: '' }
  const location = { origin: 'https://citeduo.com', pathname: guide, search: '?utm_campaign=verified_cases_launch&token=dont-store' }
  const document = {
    referrer: 'https://chatgpt.com/c/private?key=dont-store',
    documentElement: { getAttribute: () => null },
    querySelectorAll: () => [], querySelector: () => null,
    addEventListener: () => {}, getElementById: () => null,
  }
  return { sessionStorage, store, navigator, location, document }
}

describe('growth attribution', () => {
  test('joins arrival to activation even when the workspace request arrives first, and deduplicates refresh', () => {
    using db = openDb(':memory:')
    expect(recordGrowthEvent(request(), 'demo_start', envelope(appPage), 'example', db)).toBe(true)
    expect(recordGrowthEvent(request(), 'page_view', envelope(sourcePage), null, db)).toBe(true)
    expect(recordGrowthEvent(request(), 'page_view', envelope(sourcePage), null, db)).toBe(true)
    expect(recordGrowthEvent(request(), 'relation_analysis_success', envelope(appPage), 'semantic_bridge', db)).toBe(true)
    expect(recordGrowthEvent(request(), 'relation_analysis_no_path', envelope(appPage), 'bounded', db)).toBe(true)
    expect(recordGrowthEvent(request(), 'relation_analysis_failed', envelope(appPage), 'rate_limited', db)).toBe(true)
    expect(recordGrowthEvent(request(), 'relation_analysis_failed', envelope(appPage), 'timeout', db)).toBe(true)
    expect(db.query('select landing_path, landing_surface, channel, source, campaign from growth_sessions').all()).toEqual([
      { landing_path: guide, landing_surface: 'content', channel: 'ai', source: 'chatgpt', campaign: 'citeduo_readme' },
    ])
    expect(db.query('select event, path, detail from growth_events order by event, detail').all()).toEqual([
      { event: 'demo_start', path: '/papers/', detail: 'example' },
      { event: 'page_view', path: guide, detail: '' },
      { event: 'relation_analysis_failed', path: '/papers/', detail: 'rate_limited' },
      { event: 'relation_analysis_failed', path: '/papers/', detail: 'timeout' },
      { event: 'relation_analysis_no_path', path: '/papers/', detail: 'bounded' },
      { event: 'relation_analysis_success', path: '/papers/', detail: 'semantic_bridge' },
    ])
  })

  test('rejects opt-outs, bots, cross-site posts and unregistered paths; ignores unclassified details', () => {
    using db = openDb(':memory:')
    const rejectedHeaders: Record<string, string>[] = [{ 'sec-gpc': '1' }, { dnt: '1' }, { 'sec-fetch-site': 'cross-site' }, { 'user-agent': 'Googlebot' }]
    for (const headers of rejectedHeaders) {
      expect(recordGrowthEvent(request(headers), 'page_view', envelope(sourcePage), null, db)).toBe(false)
    }
    expect(recordGrowthEvent(request(), 'page_view', envelope({ ...sourcePage, path: `${guide}?token=private` }), null, db)).toBe(false)
    expect(recordGrowthEvent(request(), 'demo_start', envelope(sourcePage), null, db)).toBe(false)
    expect(db.query('select count(*) as n from growth_sessions').get()).toEqual({ n: 0 })
    const payload = envelope(appPage)
    payload.session.first.campaign = 'private query'
    expect(recordGrowthEvent(request({ cookie: 'cp_vid=secret' }), 'relation_analysis_success', payload, 'private title', db)).toBe(true)
    expect(db.query('select campaign from growth_sessions').get()).toEqual({ campaign: null })
    expect(db.query('select detail from growth_events').get()).toEqual({ detail: '' })
    expect(db.query('select count(*) as n from usage_events').get()).toEqual({ n: 0 })
  })

  test('expires old cohorts and does not reopen a session that exceeded the server cap', () => {
    using db = openDb(':memory:')
    const fresh = 'b'.repeat(32)
    const expired = 'c'.repeat(32)
    for (const [session, start] of [[id, '-5 hours'], [expired, '-91 days']]) {
      db.run(`insert into growth_sessions (id, landing_path, landing_surface, locale, channel, source, started_at)
        values (?, '/', 'home', 'en', 'direct_unknown', 'direct_unknown', datetime('now', ?))`, [session, start])
      db.run("insert into growth_events (session_id, event, path, surface, locale) values (?, 'page_view', '/', 'home', 'en')", [session])
    }
    recordGrowthEvent(request(), 'demo_start', envelope(appPage, id), 'example', db)
    recordGrowthEvent(request(), 'page_view', envelope(sourcePage, fresh), null, db)
    expect(db.query('select id from growth_sessions order by id').all()).toEqual([{ id }, { id: fresh }])
    expect(db.query('select event from growth_events').all()).toEqual([{ event: 'page_view' }, { event: 'page_view' }])
  })

  test('the emitted article script and app client share the same session without sending raw parameters', async () => {
    const { store, sessionStorage, navigator, location, document } = browserGlobals()
    const received: { event: string; growth: ReturnType<typeof envelope> }[] = []
    const req = new Request(`https://citeduo.com/site${guide}`)
    const html = await (await handlePublicSiteRequest(req, new URL(req.url)))!.text()
    const script = html.match(/<script>\s*\(function\(\)\{[\s\S]*?var analyticsPath[\s\S]*?<\/script>/)?.[0]
    expect(script).toBeDefined()
    const fetch = (url: string, options: RequestInit) => {
      expect(url).toBe('/api/analytics/event')
      expect(options.referrerPolicy).toBe('no-referrer')
      expect(options.body).not.toContain('dont-store')
      expect(options.body).not.toContain('/c/private')
      received.push(JSON.parse(options.body as string))
      return Promise.resolve(new Response(null, { status: 204 }))
    }
    const run = new Function('location', 'document', 'navigator', 'sessionStorage', 'fetch', 'window', script!.slice(8, -9))
    run(location, document, navigator, sessionStorage, fetch, {})
    expect(received).toHaveLength(1)
    expect(received[0].event).toBe('page_view')
    expect(received[0].growth.session.first).toEqual({ ...sourcePage, source: 'chatgpt', campaign: 'verified_cases_launch' })

    location.pathname = '/papers/'
    location.search = '?src=example_case&paper=do-not-send'
    document.referrer = `https://citeduo.com${guide}`
    const app = () => growthContext('/papers/', 'workspace', 'unknown', { location, referrer: document.referrer, navigator, sessionStorage })
    expect(app()).toMatchObject(received[0].growth.session)
    expect([...store.values()][0]).not.toContain('do-not-send')

    const [key, state] = [...store.entries()][0]
    const idle = JSON.parse(state)
    idle.seen -= 31 * 60_000
    store.set(key, JSON.stringify(idle))
    const restarted = app()
    expect(restarted?.id).not.toBe(received[0].growth.session.id)
    expect(restarted?.first.source).toBe('direct_unknown')
    navigator.globalPrivacyControl = true
    expect(app()).toBeNull()
    expect(store.size).toBe(0)
    run(location, document, navigator, sessionStorage, fetch, {})
    expect(received).toHaveLength(1)
  })

  test('records the dated library-guides outreach campaign', () => {
    using db = openDb(':memory:')
    const browser = browserGlobals()
    browser.location.search = '?utm_campaign=library_guides_20261226'
    const session = growthContext(guide, 'content', 'en', {
      navigator: browser.navigator,
      location: browser.location,
      sessionStorage: browser.sessionStorage,
      referrer: '',
    })
    expect(session?.first.campaign).toBe('library_guides_20261226')

    const payload = envelope(sourcePage, session!.id)
    payload.session.first.campaign = 'library_guides_20261226'
    expect(recordGrowthEvent(request(), 'page_view', payload, null, db)).toBe(true)
    expect(db.query('select campaign from growth_sessions').get()).toEqual({ campaign: 'library_guides_20261226' })
  })
})
