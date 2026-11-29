import { useEffect, useState } from 'react'
import { ThemeProvider } from './context/ThemeContext'
import { LanguageProvider, useLang } from './context/LanguageContext'
import FilterProvider, { DEFAULT_CITY, useFilters } from './context/FilterContext'
import { loadAllData, loadCities, loadTimeseries } from './lib/api'
import AppShell from './components/layout/AppShell'
import PageHeader from './components/layout/PageHeader'
import ObservationSources from './components/layout/ObservationSources'
import FilterBar from './components/FilterBar'
import LoadingState from './components/LoadingState'
import OverviewPage from './pages/OverviewPage'
import ComparePage from './pages/ComparePage'
import QualityPage from './pages/QualityPage'
import TemporalPage from './pages/TemporalPage'
import CorrelationsPage from './pages/CorrelationsPage'
import DebutantHomePage from './pages/DebutantHomePage'
import DebutantCityPage from './pages/DebutantCityPage'
import DebutantTrendPage from './pages/DebutantTrendPage'

const expertPages = {
  overview: OverviewPage,
  compare: ComparePage,
  quality: QualityPage,
  temporal: TemporalPage,
  correlations: CorrelationsPage,
}

const debutantPages = {
  accueil: DebutantHomePage,
  'ma-ville': DebutantCityPage,
  evolution: DebutantTrendPage,
}

function Dashboard() {
  const { mode, filterParams, filtersKey, validDates, range, setRange, reset, setCity, awaitingDefault, skipDefault } = useFilters()
  const { t } = useLang()
  const [result, setResult] = useState(null)
  const [failure, setFailure] = useState(null)
  const [retry, setRetry] = useState(0)
  const [selection, setSelection] = useState({ mode: 'expert', page: 'overview' })
  const [baseline, setBaseline] = useState(null)
  const { city, from, to } = filterParams

  useEffect(() => {
    if (!validDates || awaitingDefault) return
    const controller = new AbortController()
    loadAllData({ city, from, to }, controller.signal)
      .then(data => {
        if (controller.signal.aborted) return
        setFailure(null)
        setResult({ data, key: filtersKey, params: { city, from, to }, retry })
      })
      .catch(error => {
        if (!controller.signal.aborted) setFailure({ error, key: filtersKey, retry })
      })
    return () => controller.abort()
  }, [city, from, to, filtersKey, retry, validDates, awaitingDefault])

  // Référence globale (toutes villes, toute la période) : liste des villes et bornes de dates.
  useEffect(() => {
    if (baseline) return
    const controller = new AbortController()
    Promise.all([loadCities({}, controller.signal), loadTimeseries({}, controller.signal)])
      .then(([cities, timeseries]) => {
        if (controller.signal.aborted) return
        const dates = timeseries.map(row => row.full_date?.slice(0, 10)).filter(Boolean).sort()
        setBaseline(cities)
        if (dates.length) setRange({ min: dates[0], max: dates.at(-1) })
        else skipDefault()
      })
      .catch(() => { if (!controller.signal.aborted) skipDefault() })
    return () => controller.abort()
  }, [baseline, setRange, skipDefault, retry])

  useEffect(() => {
    if (!baseline?.length || !city || baseline.some(row => row.city_name === city)) return
    setCity(baseline.some(row => row.city_name === DEFAULT_CITY) ? DEFAULT_CITY : 'all')
  }, [baseline, city, setCity])

  const pages = mode === 'debutant' ? debutantPages : expertPages
  const page = selection.mode === mode ? selection.page : Object.keys(pages)[0]
  const ActivePage = pages[page]
  const current = validDates && result?.key === filtersKey && result.retry === retry
  const error = validDates && failure?.key === filtersKey && failure.retry === retry ? failure.error : null
  const pending = validDates && !current && !error
  const data = result?.data
  const empty = current && data.kpis.nb_mesures === 0
  const cityOptions = baseline ?? data?.cities ?? []
  const showInlineCity = page === 'ma-ville' && data && !empty
  const atlasPage = page === 'overview' || page === 'accueil'
  const loading = pending && !data
  // Le squelette de l'accueil porte déjà le titre de la bande atlas : pas d'en-tête de page en double.
  const showAtlas = atlasPage && (loading || (data && !empty))

  function changePage(nextPage) {
    setSelection({ mode, page: nextPage })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  return (
    <AppShell pages={Object.keys(pages)} page={page} onPageChange={changePage}>
      {!showAtlas && <PageHeader page={page} />}
      <FilterBar cities={cityOptions} latest={range.max} earliest={range.min} showCity={!showInlineCity} />
      {error && <p role="alert" className="status-box">
        {t(error.status === 404 ? 'data.route' : 'data.error')}{' '}
        <button onClick={() => setRetry(value => value + 1)}>{t('data.retry')}</button>
      </p>}
      {data?.unavailable?.length > 0 && <p role="status" className="status-box">
        {t('data.partial', { panels: data.unavailable.map(key => t('data.' + key)).join(', ') })}{' '}
        <button onClick={() => setRetry(value => value + 1)}>{t('data.retry')}</button>
      </p>}
      {data && !current && <p role="status" className="status-box">{t(pending ? 'data.refresh' : 'data.stale')}</p>}
      {empty
        ? <p role="status" className="status-box">{t('data.empty')}{' '}<button onClick={reset}>{t('action.reset')}</button></p>
        : data ? <ActivePage key={page} data={data} cityOptions={cityOptions} onPageChange={changePage} activeParams={current ? result.params : null} dataParams={result.params} />
          : loading && <LoadingState page={page} />}
      <ObservationSources range={range} />
    </AppShell>
  )

}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <FilterProvider>
          <Dashboard />
        </FilterProvider>
      </LanguageProvider>
    </ThemeProvider>
  )
}
