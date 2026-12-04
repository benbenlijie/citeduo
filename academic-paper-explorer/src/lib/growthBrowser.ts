import { growthContext } from './growth'

export function analyticsAllowed() {
  if (import.meta.env?.VITE_ANALYTICS_ENABLED !== '0' && (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl !== true && navigator.doNotTrack !== '1') return true
  try { sessionStorage.removeItem('citeduo_growth_session_v1') } catch { /* Storage is optional. */ }
  return false
}

export function workspaceGrowthContext() {
  const route = window.location.pathname.includes('/read/') ? '/papers/read' : '/papers/'
  let session = null
  try { session = growthContext(route, 'workspace', 'unknown', { navigator, location, sessionStorage, referrer: document.referrer }) } catch { /* Storage is optional. */ }
  return { path: route, surface: 'workspace' as const, locale: 'unknown' as const, session }
}
