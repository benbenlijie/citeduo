import React from 'react'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../lib/theme'

interface ThemeToggleProps {
  className?: string
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
  const { isDark, toggleTheme } = useTheme()
  const label = isDark ? '切换为浅色学术主题' : '切换为深色学术主题'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-gray-700 bg-gray-800 px-2.5 text-gray-200 transition-colors hover:border-emerald-500/60 hover:text-white ${className}`}
    >
      {isDark ? <Sun className="h-4 w-4 text-amber-300" aria-hidden="true" /> : <Moon className="h-4 w-4 text-teal-700" aria-hidden="true" />}
    </button>
  )
}

export default ThemeToggle
