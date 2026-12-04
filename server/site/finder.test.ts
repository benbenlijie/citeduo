import { describe, expect, test } from 'bun:test'
import { handlePublicSiteRequest, listSitemapEntries } from './router'
import { finderPath } from './finder-copy'

// Import the browser module without adding DOM to the backend TypeScript target.
const client = new URL('./assets/citation-finder.js', import.meta.url).href
const { normalizeFinderId, lookupPair } = await import(client)
const requestSite = (path: string, method = 'GET') => {
  const url = new URL(path, 'https://citeduo.com')
  return handlePublicSiteRequest(new Request(url.href, { method }), url)
}

describe('citation finder SEO and fallback', () => {
  for (const locale of ['en', 'zh'] as const) {
    test(`${locale} is canonical, reciprocal, discoverable and static with JavaScript off`, async () => {
      const path = finderPath(locale)
      const res = (await requestSite(`${path}?utm_campaign=test&from=do-not-render`))!
      expect(res.status).toBe(200)
      const html = await res.text()
      expect(html).not.toContain('do-not-render')
      expect(html).toContain(`<link rel="canonical" href="https://citeduo.com${path}">`)
      expect(html).toContain(`<link rel="alternate" hreflang="en" href="https://citeduo.com${finderPath('en')}">`)
      expect(html).toContain(`<link rel="alternate" hreflang="zh-Hans" href="https://citeduo.com${finderPath('zh')}">`)
      expect(html).toContain('<form class="finder-box" id="citation-finder" method="post"')
      expect(html).toContain('data-endpoint="/papers/api/connect"')
      expect(html).toContain('data-workspace="/papers/"')
      expect(html).toContain('src="/site-assets/citation-finder.js?v=2"')
      expect(html).toContain('https://arxiv.org/abs/2406.09246')
      expect(html).toContain('https://arxiv.org/abs/2307.15818')
      expect(html).toContain('https://arxiv.org/abs/2304.02643')
      expect(html).toContain('<noscript>')
      expect((await requestSite(`/site${path}`, 'HEAD'))!.status).toBe(200)
      expect(listSitemapEntries(locale).filter(({ loc }) => new URL(loc).pathname === path)).toHaveLength(1)
      const home = (await requestSite(locale === 'en' ? '/site/' : '/zh/'))!
      expect(await home.text()).toContain(`href="${path}"`)
      const redirect = (await requestSite(`${path.slice(0, -1)}?utm_source=test`))!
      expect(redirect.status).toBe(301)
      expect(redirect.headers.get('location')).toBe(`${path}?utm_source=test`)
    })
  }
  test('non-canonical tool slugs are true noindex 404s and the JS is served as JS', async () => {
    for (const path of ['/tools/bogus/', '/zh/tools/bogus/', `${finderPath('en')}paper-a`]) {
      const res = (await requestSite(path))!
      expect(res.status).toBe(404)
      expect(await res.text()).toContain('noindex,follow')
    }
    const asset = (await requestSite('/site-assets/citation-finder.js?v=2'))!
    expect(asset.status).toBe(200)
    expect(asset.headers.get('content-type')).toContain('javascript')
  })
})

describe('citation finder identifiers and lookup', () => {
  test('normalizes pasted DOIs and modern arXiv identifiers without accepting arbitrary URLs', () => {
    for (const doi of [' 10.1038/Nature12373 ', 'doi:10.1038/nature12373', 'https://dx.doi.org/10.1038%2fNature12373?utm_source=test#fragment']) {
      expect(normalizeFinderId(doi)).toBe('10.1038/nature12373')
    }
    for (const id of ['2406.09246', 'arXiv:2406.09246v2', 'https://arxiv.org/abs/2406.09246', 'https://arxiv.org/pdf/2406.09246v2.pdf', 'https://doi.org/10.48550/arXiv.2406.09246']) {
      expect(normalizeFinderId(id)).toBe('2406.09246')
    }
    for (const bad of ['', 'https://doi.org/2406.09246', 'https://arxiv.org.evil.test/abs/2406.09246', 'https://arxiv.org@evil.test/abs/2406.09246', 'https://evil.test/10.1038/nature12373', 'https://arxiv.org/abs/2406.09246.pdf', '10.1038/invalid title', '10.1042/' + 'a'.repeat(513)]) {
      expect(normalizeFinderId(bad)).toBeNull()
    }
  })
  test('keeps paper IDs in the POST body and distinguishes no path from failures', async () => {
    const invoke = (res: Response) => lookupPair('/papers/api/connect', '2406.09246', '2307.15818', {
      request: async (url: string, options: RequestInit) => {
        expect(url).toBe('/papers/api/connect')
        expect(options.method).toBe('POST')
        expect(options.body).toBe('{"from_id":"2406.09246","to_id":"2307.15818"}')
        return res
      },
    })
    expect(await invoke(Response.json({ data: { found: false, stats: { truncated: true } } }))).toEqual({ data: { found: false, stats: { truncated: true } } })
    expect(await invoke(new Response('rate limited', { status: 429 }))).toEqual({ error: 'rate', detail: 'rate_limited' })
    expect(await invoke(new Response('proxy timeout', { status: 504 }))).toEqual({ error: 'timeout', detail: 'timeout' })
    expect(await invoke(new Response('unavailable', { status: 503 }))).toEqual({ error: 'unavailable', detail: 'upstream_unavailable' })
    expect(await invoke(new Response('proxy 404', { status: 404 }))).toEqual({ error: 'error', detail: 'other' })
    expect(await invoke(Response.json({ error: { code: 'PAPER_NOT_FOUND' } }, { status: 404 }))).toEqual({ error: 'missing', detail: 'other' })
    expect(await invoke(Response.json({ data: { found: true } }))).toEqual({ error: 'error', detail: 'other' })
  })
  test('times out the client without an automatic retry', async () => {
    let calls = 0
    const result = await lookupPair('/papers/api/connect', '2406.09246', '2307.15818', {
      timeoutMs: 5,
      request: (_url: string, options: RequestInit) => new Promise((_resolve, reject) => {
        calls++
        options.signal!.addEventListener('abort', () => reject(Error('aborted')), { once: true })
      }),
    })
    expect(calls).toBe(1)
    expect(result).toEqual({ error: 'timeout', detail: 'timeout' })
  })
})
