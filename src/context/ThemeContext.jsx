import { createContext, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext(null)

export const THEME_PREFERENCES = ['light', 'dark', 'system']
const THEME_COLORS = { light: '#f2f7f7', dark: '#08161c' }

function readPreference() {
  try {
    const saved = localStorage.getItem('theme')
    if (THEME_PREFERENCES.includes(saved)) return saved
  } catch { /* stockage indisponible */ }
  return 'system'
}

const systemQuery = () => window.matchMedia('(prefers-color-scheme: dark)')

export function ThemeProvider({ children }) {
  const [preference, setPreference] = useState(readPreference)
  const [systemDark, setSystemDark] = useState(() => systemQuery().matches)

  useEffect(() => {
    const query = systemQuery()
    const sync = event => setSystemDark(event.matches)
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  const theme = preference === 'system' ? (systemDark ? 'dark' : 'light') : preference

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
  }, [theme])

  useEffect(() => {
    try { localStorage.setItem('theme', preference) } catch { /* stockage indisponible */ }
  }, [preference])

  function cycleTheme() {
    setPreference(value => THEME_PREFERENCES[(THEME_PREFERENCES.indexOf(value) + 1) % THEME_PREFERENCES.length])
  }

  return (
    <ThemeContext.Provider value={{ theme, preference, setPreference, cycleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
