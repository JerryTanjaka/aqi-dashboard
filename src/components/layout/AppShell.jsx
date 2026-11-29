import { useEffect, useRef } from 'react'
import { useLang } from '../../context/LanguageContext'
import { THEME_PREFERENCES, useTheme } from '../../context/ThemeContext'
import { useFilters } from '../../context/FilterContext'
import Icon from './Icon'

function Navigation({ pages, page, onPageChange, close }) {
  const { t } = useLang()
  return <nav aria-label={t('layout.navigation')} className="primary-nav">
    {pages.map(id => <button key={id} aria-current={id === page ? 'page' : undefined} onClick={() => { onPageChange(id); close?.() }}>
      {t('tab.' + id)}
    </button>)}
  </nav>
}

function Preferences({ showTheme = true }) {
  const { lang, setLang, t } = useLang()
  const { mode, setMode } = useFilters()
  return <div className="topbar-preferences">
    <div className="preference-switch" role="group" aria-label={t('layout.mode')}>
      {['debutant', 'expert'].map(id => <button key={id} aria-pressed={id === mode} onClick={() => setMode(id)}>{t('mode.' + id)}</button>)}
    </div>
    <div className="language-switch" role="group" aria-label={t('layout.language')}>
      {['fr', 'en'].map(id => <button key={id} lang={id} aria-pressed={lang === id} onClick={() => setLang(id)}>{id.toUpperCase()}</button>)}
    </div>
    {showTheme && <ThemeButton />}
  </div>
}

const themeIcons = { light: 'sun', dark: 'moon', system: 'monitor' }

function ThemeButton() {
  const { t } = useLang()
  const { preference, cycleTheme } = useTheme()
  const label = `${t('theme.label')} : ${t('theme.' + preference)}`
  return <button className="topbar-icon" onClick={cycleTheme} aria-label={label} title={label}>
    <Icon name={themeIcons[preference]} size={19} />
  </button>
}

function ThemeSwitch() {
  const { t } = useLang()
  const { preference, setPreference } = useTheme()
  return <div className="preference-switch theme-switch" role="group" aria-label={t('theme.label')}>
    {THEME_PREFERENCES.map(id => <button key={id} aria-pressed={id === preference} onClick={() => setPreference(id)}>
      <Icon name={themeIcons[id]} size={15} />{t('theme.' + id)}
    </button>)}
  </div>
}

export default function AppShell({ pages, page, onPageChange, children }) {
  const { t } = useLang()
  const drawer = useRef(null)
  const trigger = useRef(null)
  const top = useRef(null)
  useEffect(() => {
    const breakpoint = matchMedia('(min-width: 1180px)')
    const closeOnDesktop = event => { if (event.matches && drawer.current?.open) drawer.current.close() }
    breakpoint.addEventListener('change', closeOnDesktop)
    return () => breakpoint.removeEventListener('change', closeOnDesktop)
  }, [])
  const props = { pages, page, onPageChange }
  return <div className="app-shell">
    <a className="skip-link" href="#contenu">{t('layout.skip')}</a>
    <header className="topbar" ref={top}>
      <div className="topbar-inner">
        <button className="aeris-brand" onClick={() => onPageChange(pages[0])}>
          <picture>
            <source media="(prefers-reduced-motion: reduce)" srcSet="/aeris-lagon.svg" />
            <img src="/aeris-lagon-animated.svg" width="120" height="44" alt="AERIS" />
          </picture>
        </button>
        <div className="topbar-desktop">
          <Navigation {...props} />
          <Preferences />
        </div>
        <span className="mobile-page-name">{t('tab.' + page)}</span>
        <div className="topbar-mobile">
          <ThemeButton />
          <button ref={trigger} className="topbar-icon" aria-label={t('layout.open')} aria-haspopup="dialog" aria-controls="mobile-nav" onClick={() => drawer.current.showModal()}><Icon name="menu" /></button>
        </div>
      </div>
    </header>
    <dialog id="mobile-nav" className="mobile-drawer" ref={drawer} aria-label={t('layout.navigation')}
      onClose={() => { if (trigger.current?.getClientRects().length) trigger.current.focus(); else top.current?.querySelector('.aeris-brand')?.focus() }}>
      <div className="drawer-heading"><strong>{t('layout.navigation')}</strong><button className="topbar-icon" onClick={() => drawer.current.close()} aria-label={t('layout.close')} autoFocus><Icon name="close" /></button></div>
      <Navigation {...props} close={() => drawer.current.close()} />
      <Preferences showTheme={false} />
      <ThemeSwitch />
    </dialog>
    <div id="contenu" tabIndex={-1} className="app-content">{children}</div>
  </div>
}
