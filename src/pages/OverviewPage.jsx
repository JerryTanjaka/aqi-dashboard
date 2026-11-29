import { useState } from 'react'
import AtlasFeature, { AtlasPhotoCredit } from '../components/layout/AtlasFeature'
import Panel from '../components/Panel'
import ChartWhy from '../components/ChartWhy'
import RecapTable from '../components/RecapTable'
import LineChart from '../components/charts/LineChart'
import { useLang } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import { cityColor } from '../lib/theme'
import AnalysisState from '../components/AnalysisState'
import MonthlyLine from '../components/charts/MonthlyLine'
import useAnalysis from '../lib/useAnalysis'
import { loadCities, loadMissing, loadPatterns } from '../lib/api'
import { formatPeriod, formatValue } from '../lib/observations'

export default function OverviewPage({ data, activeParams, dataParams, cityOptions, onPageChange }) {
  const { t, lang } = useLang()
  const { theme } = useTheme()
  const analysis = useAnalysis(loadPatterns, dataParams)
  const allCitiesPeriod = { from: dataParams.from, to: dataParams.to }
  const ranking = useAnalysis(loadCities, dataParams.city ? allCitiesPeriod : null)
  const fetchRecap = Boolean(dataParams.city || data.unavailable?.includes('missing'))
  const recap = useAnalysis(loadMissing, fetchRecap ? allCitiesPeriod : null)
  const recapRows = fetchRecap ? recap.data : data.missing
  const rankingCities = dataParams.city ? ranking.data : data.cities
  const [selected, setSelected] = useState(null)
  const [monthly, setMonthly] = useState(false)
  const period = formatPeriod(data.timeseries, lang)
  const mapSelection = selected && selected.cityFilter === dataParams.city ? selected.name : dataParams.city ?? null
  const scopedSelection = data.cities.some(row => row.city_name === mapSelection) ? mapSelection : null
  const selectCity = name => setSelected({ cityFilter: dataParams.city, name })
  const rows = (rankingCities ?? []).filter(row => Number.isFinite(row.avg_aqi)).sort((a, b) => a.avg_aqi - b.avg_aqi || a.city_name.localeCompare(b.city_name, lang))
  const max = Math.max(0, ...rows.map(row => row.avg_aqi))
  const series = data.timeseries.filter(row => Number.isFinite(row.avg_aqi) && row.full_date)
  const peak = series.reduce((best, row) => !best || row.avg_aqi > best.avg_aqi ? row : best, null)
  const peakDate = peak ? new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(peak.full_date.slice(0, 10))) : ''
  const highest = rows.at(-1) && rows.length > 1 ? rows.at(-1) : null
  const coverage = (recapRows ?? []).reduce((total, row) => {
    const count = Number(row.nb_mesures) || 0
    total.count += count
    total.weighted += (Number(row.missing_pct) || 0) / 100 * count
    total.interpolated += Number(row.nb_interpolated) || 0
    return total
  }, { count: 0, weighted: 0, interpolated: 0 })
  coverage.missing = coverage.count ? coverage.weighted / coverage.count : null
  const dayCount = new Set(series.map(row => row.full_date.slice(0, 10))).size

  return <main className="overview-main">
    <AtlasFeature kpis={data.kpis} cities={data.cities} period={period}
      dataParams={dataParams} cityOptions={cityOptions} selected={mapSelection} onSelect={selectCity} canFilter={Boolean(activeParams)} />

    <section id="observations" className="atlas-analysis" tabIndex={-1} aria-labelledby="atlas-analysis-title">
      <div className="atlas-analysis-heading"><h2 id="atlas-analysis-title">{t('atlas.analysis')}</h2>{period && <p>{period}</p>}</div>
      <div className="bento">
        <Panel className="trend-panel span-8" icon="trend" title={t('overview.lineTitle')} subtitle={period} action={
          <div className="chart-frequency" role="group" aria-label={t('atlas.granularity')}>
            <button aria-pressed={!monthly} onClick={() => setMonthly(false)}>{t('atlas.day')}</button>
            <button aria-pressed={monthly} onClick={() => setMonthly(true)}>{t('atlas.month')}</button>
          </div>
        }>
          {monthly ? analysis.data ? <MonthlyLine rows={analysis.data.monthly} highlighted={scopedSelection} /> : <AnalysisState {...analysis} /> : <LineChart timeseries={data.timeseries} highlighted={scopedSelection} />}
          <ChartWhy label={t('atlas.readChart')}>{t(monthly ? 'overview.monthlyWhy' : 'overview.lineNote')}</ChartWhy>
        </Panel>
        <div className="bento-col span-4">
        <Panel className="ranking-panel" icon="chart" title={t('overview.ranking')} subtitle={t('overview.rankingAll')}>
          {!rankingCities ? <AnalysisState {...ranking} /> : rows.length ? <ol className="rank-list">
            {rows.map(row => <li key={row.city_name}>
              <button aria-pressed={mapSelection === row.city_name} onClick={() => selectCity(mapSelection === row.city_name ? null : row.city_name)}>
                <span className="rank-number">{rows.findIndex(other => other.avg_aqi === row.avg_aqi) + 1}</span>
                <span className="truncate font-semibold" title={row.city_name}>{row.city_name}</span>
                <span className="rank-bar" aria-hidden="true" style={{ '--city-color': cityColor(row.city_name, theme) }}><span style={{ width: (max ? Math.max(0, row.avg_aqi) / max * 100 : 0) + '%' }} /></span>
                <strong>{formatValue(row.avg_aqi, lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
              </button>
            </li>)}
          </ol> : <p className="text-muted">{t('data.empty')}</p>}
          <button className="ranking-action text-action" onClick={() => onPageChange('compare')}>{t('atlas.compare')}</button>
        </Panel>
        {peak && <Panel className="period-reading grow" title={t('overview.reading')} icon="calendar">
          <dl>
            <div><dt>{t('overview.peak')}</dt><dd>{formatValue(peak.avg_aqi, lang, { maximumFractionDigits: 2 })}<small>{t('overview.peakNote', { city: peak.city_name, date: peakDate })}</small></dd></div>
            {highest && <div><dt>{t('overview.highestCity')}</dt><dd><i aria-hidden="true" style={{ background: cityColor(highest.city_name, theme) }} />{highest.city_name}<small>{formatValue(highest.avg_aqi, lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} AQI</small></dd></div>}
            <div><dt>{t('overview.daysObserved', { count: formatValue(dayCount, lang) })}</dt></div>
          </dl>
        </Panel>}
        </div>
      </div>

      <Panel className="observation-panel" icon="layers" title={t('overview.recap')} subtitle={t('overview.recapScope')}>
        {recapRows ? <>
          <dl className="coverage-summary">
            <div><dt>{t('kpi.cities')}</dt><dd>{formatValue(recapRows.length, lang)}</dd></div>
            <div><dt>{t('table.measurements')}</dt><dd>{formatValue(coverage.count, lang)}</dd></div>
            <div><dt>{t('overview.missingShare')}</dt><dd>{formatValue(coverage.missing, lang, { style: 'percent', maximumFractionDigits: 2 })}</dd></div>
            <div><dt>{t('kpi.interpolated')}</dt><dd>{formatValue(coverage.interpolated, lang)}</dd></div>
          </dl>
          <details className="method recap-detail"><summary>{t('overview.recapDetail')}</summary><RecapTable missing={recapRows} /></details>
        </> : <AnalysisState {...recap} />}
        <ChartWhy>
          {t('overview.methodText')}{' '}
          <AtlasPhotoCredit />
        </ChartWhy>
      </Panel>
    </section>
  </main>
}
