export type GrowthSurface = 'home' | 'content' | 'workspace'
export type GrowthLocale = 'en' | 'zh' | 'unknown'

interface GrowthBrowser {
  navigator: { globalPrivacyControl?: boolean; doNotTrack?: string | null }
  location: { origin: string; search: string }
  sessionStorage: { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }
  referrer: string
}

/** Also inlined in SSR pages: keep the function self-contained and free of imports. */
export function growthContext(path: string, surface: GrowthSurface, locale: GrowthLocale, browser: GrowthBrowser) {
  try {
    const { navigator, location, sessionStorage, referrer } = browser
    const key = 'citeduo_growth_session_v1'
    if (navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') {
      sessionStorage.removeItem(key)
      return null
    }
    const now = Date.now()
    const stored = sessionStorage.getItem(key)
    let state = stored ? JSON.parse(stored) : null
    if (!state || !/^[a-f0-9]{32}$/.test(state.id) || !state.first ||
      !(state.seen <= now && now - state.seen < 30 * 60_000 && now - state.started < 4 * 60 * 60_000)) {
      const sources: Record<string, string> = {
        'www.google.com': 'google', 'google.com': 'google', 'www.google.co.uk': 'google',
        'www.google.ca': 'google', 'www.google.de': 'google', 'www.google.co.jp': 'google',
        'www.bing.com': 'bing', 'bing.com': 'bing', 'duckduckgo.com': 'duckduckgo',
        'www.baidu.com': 'baidu', 'search.brave.com': 'brave',
        'chatgpt.com': 'chatgpt', 'chat.openai.com': 'chatgpt',
        'www.perplexity.ai': 'perplexity', 'perplexity.ai': 'perplexity',
        'claude.ai': 'claude', 'gemini.google.com': 'gemini', 'copilot.microsoft.com': 'copilot',
        'github.com': 'github', 'watchdeep.net': 'watchdeep', 'www.watchdeep.net': 'watchdeep',
      }
      let source = 'direct_unknown'
      const ref = referrer ? new URL(referrer) : null
      const external = ref && ref.origin !== location.origin
      if (external && (ref.protocol === 'https:' || ref.protocol === 'http:')) {
        source = Object.prototype.hasOwnProperty.call(sources, ref.hostname) ? sources[ref.hostname] : 'other_referral'
      }
      const campaign = new URLSearchParams(location.search).get('utm_campaign')
      const allowedCampaigns = ['citeduo_readme', 'citation_chaining_worksheet', 'verified_cases_launch', 'library_guides_20261226']
      const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
      state = {
        id, started: now, seen: now,
        first: { path, surface, locale, source, campaign: (!ref || external) && campaign && allowedCampaigns.includes(campaign) ? campaign : null },
      }
    }
    state.seen = now
    sessionStorage.setItem(key, JSON.stringify(state))
    return { id: state.id, first: state.first } as {
      id: string
      first: { path: string; surface: GrowthSurface; locale: GrowthLocale; source: string; campaign: string | null }
    }
  } catch {
    // Storage disabled, invalid browser state, or missing crypto: never invent a session.
    return null
  }
}
