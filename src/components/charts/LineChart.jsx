import { useMemo, useState } from 'react'
import { Line } from 'react-chartjs-2'
import { useTheme } from '../../context/ThemeContext'
import { useLang } from '../../context/LanguageContext'
import { cityColor, chartAxis, chartOptions } from '../../lib/theme'
import { formatValue } from '../../lib/observations'

const dash = [[], [6, 3], [2, 3], [7, 3, 2, 3], [10, 3]]
const knownCities = ['Antananarivo', 'Antsiranana', 'Mahajanga', 'Toamasina', 'Toliara']

function buildSeries(rows, monthly) {
  const series = new Map()
  const dates = []
  for (const row of rows) {
    const date = row.full_date?.slice(0, 10)
    if (!date) continue
    if (!series.has(row.city_name)) series.set(row.city_name, new Map())
    series.get(row.city_name).set(date, row.avg_aqi)
    dates.push(date)
  }
  if (!dates.length) return { days: [], series }
  dates.sort()
  const days = []
  const end = new Date(dates.at(-1))
  for (const day = new Date(dates[0]); day <= end;) {
    days.push(day.toISOString().slice(0, 10))
    if (monthly) day.setUTCMonth(day.getUTCMonth() + 1)
    else day.setUTCDate(day.getUTCDate() + 1)
  }
  return { days, series }
}

export default function LineChart({ timeseries, monthly = false, highlighted }) {
  const { theme } = useTheme()
  const { t, lang } = useLang()
  const [hidden, setHidden] = useState([])
  const [showValues, setShowValues] = useState(false)
  const title = t(monthly ? 'overview.monthlySubtitle' : 'overview.lineSubtitle')
  const { days, series } = useMemo(() => buildSeries(timeseries, monthly), [timeseries, monthly])
  const date = new Intl.DateTimeFormat(lang, monthly ? { month: 'short', year: '2-digit', timeZone: 'UTC' } : { day: '2-digit', month: 'short', timeZone: 'UTC' })
  const fullDate = new Intl.DateTimeFormat(lang, monthly ? { month: 'long', year: 'numeric', timeZone: 'UTC' } : { dateStyle: 'medium', timeZone: 'UTC' })
  const names = [...series.keys()].sort()
  if (!timeseries.some(row => Number.isFinite(row.avg_aqi))) return <p className="status-box">{t('data.empty')}</p>
  const active = names.includes(highlighted) && !hidden.includes(highlighted) ? highlighted : null
  const datasets = names.map((name, i) => ({
    label: name,
    borderColor: cityColor(name, theme) + (active && active !== name ? 'ac' : ''),
    backgroundColor: cityColor(name, theme),
    borderDash: dash[(knownCities.includes(name) ? knownCities.indexOf(name) : i) % dash.length],
    data: days.map(day => series.get(name).get(day) ?? null),
    spanGaps: false,
    tension: 0,
    pointRadius: days.length < 8 ? 2.5 : 0,
    pointHoverRadius: 4,
    borderWidth: active === name ? 3 : 2,
    order: active === name ? 0 : 1,
    hidden: hidden.includes(name),
  }))
  const options = chartOptions(lang)
  options.interaction = { mode: 'index', intersect: false }
  options.scales = { x: chartAxis(), y: chartAxis({ title: t('chart.aqiAvg'), vertical: true, maxTicksLimit: 6 }) }
  options.scales.x.ticks.callback = index => date.format(new Date(days[index]))
  options.plugins.tooltip.callbacks = {
    title: items => fullDate.format(new Date(days[items[0].dataIndex])),
    label: item => item.dataset.label + ' · ' + formatValue(item.parsed.y, lang, { maximumFractionDigits: 3 }) + ' AQI',
  }
  return <div className="line-instrument">
    <div className="chart-legend" role="group" aria-label={t('overview.series')}>
      {datasets.map(dataset => <button key={dataset.label} aria-pressed={!dataset.hidden} data-highlighted={active === dataset.label} onClick={() => setHidden(previous => previous.includes(dataset.label) ? previous.filter(name => name !== dataset.label) : [...previous, dataset.label])}>
        <span aria-hidden="true" style={{ borderColor: dataset.backgroundColor, borderTopStyle: dataset.borderDash.length ? 'dashed' : 'solid' }} />{dataset.label}
      </button>)}
    </div>
    <div className="chart-time"><Line role="img" aria-label={title} data={{ labels: days, datasets }} options={options} /></div>
    <details className="method" onToggle={event => setShowValues(event.currentTarget.open)}>
      <summary>{t('overview.readValues')}</summary>
      {showValues && <div className="table-scroll" tabIndex={0} role="region" aria-label={title}>
        <table className="data-table">
          <caption className="sr-only">{title}</caption>
          <thead><tr><th scope="col">{t('filters.period')}</th>{names.map(name => <th scope="col" key={name}>{name}</th>)}</tr></thead>
          <tbody>{days.map(day => <tr key={day}><th scope="row">{fullDate.format(new Date(day))}</th>{names.map(name => <td key={name}>{series.get(name).get(day) == null ? t('data.unavailable') : formatValue(series.get(name).get(day), lang, { maximumFractionDigits: 3 })}</td>)}</tr>)}</tbody>
        </table>
      </div>}
    </details>
  </div>
}
