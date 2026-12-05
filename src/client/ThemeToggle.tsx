import { Moon, Sun } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

type Theme = 'light' | 'dark'

function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.dataset.theme = theme
  const themeColor = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  )
  const paper = getComputedStyle(root).getPropertyValue('--paper').trim()
  if (themeColor && paper) themeColor.content = paper
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  )
  const manuallySelected = useRef(false)
  const isDark = theme === 'dark'

  useEffect(() => {
    const preference = window.matchMedia('(prefers-color-scheme: dark)')
    try {
      const saved = localStorage.getItem('rowbook-theme')
      if (saved === 'light' || saved === 'dark') manuallySelected.current = true
    } catch {
      // Theme switching still works for the current page.
    }

    function followDevice() {
      if (manuallySelected.current) return
      const next = preference.matches ? 'dark' : 'light'
      applyTheme(next)
      setTheme(next)
    }

    followDevice()
    preference.addEventListener('change', followDevice)
    return () => preference.removeEventListener('change', followDevice)
  }, [])

  function toggleTheme() {
    const next = isDark ? 'light' : 'dark'
    manuallySelected.current = true
    applyTheme(next)
    setTheme(next)
    try {
      localStorage.setItem('rowbook-theme', next)
    } catch {
      // The selected theme remains active until the page reloads.
    }
  }

  return (
    <button
      aria-label="Dark Theme"
      aria-pressed={isDark}
      className="icon-button theme-toggle"
      onClick={toggleTheme}
      title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
      type="button"
    >
      {isDark ? (
        <Sun aria-hidden="true" size={18} />
      ) : (
        <Moon aria-hidden="true" size={18} />
      )}
    </button>
  )
}
