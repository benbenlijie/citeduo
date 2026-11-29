import { useCallback, useEffect, useState } from 'react'

export type CiteDuoTheme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'citeduo_theme'
const THEME_EVENT = 'citeduo:theme-change'

export function readStoredTheme(): CiteDuoTheme {
  if (typeof document === 'undefined') return 'light'
  const attr = document.documentElement.getAttribute('data-theme')
  if (attr === 'dark' || attr === 'light') return attr
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (stored === 'dark' || stored === 'light') return stored
  } catch {
    // Ignore storage failures in restricted browsing contexts.
  }
  return 'light'
}

export function applyTheme(theme: CiteDuoTheme): void {
  if (typeof document === 'undefined') return
  document.documentElement.setAttribute('data-theme', theme)
  document.documentElement.classList.toggle('dark', theme === 'dark')
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', theme === 'dark' ? '#080d18' : '#faf8f4')
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Ignore storage failures.
  }
  window.dispatchEvent(new CustomEvent<CiteDuoTheme>(THEME_EVENT, { detail: theme }))
}

export function useTheme() {
  const [theme, setThemeState] = useState<CiteDuoTheme>(() => readStoredTheme())

  useEffect(() => {
    const sync = () => setThemeState(readStoredTheme())
    const onCustom = (event: Event) => {
      const next = (event as CustomEvent<CiteDuoTheme>).detail
      if (next === 'dark' || next === 'light') setThemeState(next)
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY && (event.newValue === 'dark' || event.newValue === 'light')) {
        applyTheme(event.newValue)
      }
    }
    // Ensure DOM classes match initial resolved state even in unit tests.
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.classList.toggle('dark', theme === 'dark')
    window.addEventListener(THEME_EVENT, onCustom)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener(THEME_EVENT, onCustom)
      window.removeEventListener('storage', onStorage)
    }
  }, [theme])

  const setTheme = useCallback((next: CiteDuoTheme) => {
    setThemeState(next)
    applyTheme(next)
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(readStoredTheme() === 'dark' ? 'light' : 'dark')
  }, [setTheme])

  return { theme, isDark: theme === 'dark', setTheme, toggleTheme }
}
