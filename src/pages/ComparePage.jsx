import { useState } from 'react'
import Card from '../components/Card'
import Panel from '../components/Panel'
import ChartWhy from '../components/ChartWhy'
import BarCities from '../components/charts/BarCities'
import StackedPollutants from '../components/charts/StackedPollutants'
import DonutCityShare from '../components/charts/DonutCityShare'
import { useLang } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import { cityColor, pollutantLabels } from '../lib/theme'
import { formatPeriod, formatValue } from '../lib/observations'

const glossaryKeys = { pm2_5: 'pm25', pm10: 'pm10', no2: 'no2', o3: 'o3', co: 'co', so2: 'so2', nh3: 'nh3' }

export default function ComparePage({ data }) {
  const { t, lang } = useLang()
  const { theme } = useTheme()
  const [sort, setSort] = useState('aqi')
  const [selected, setSelected] = useState(null)
  const active = data.cities.some(row => row.city_name === selected) ? selected : null
  const selection = city => setSelected(value => value === city ? null : city)
  const period = formatPeriod(data.timeseries, lang)
  const values = data.cities.map(row => row.avg_aqi).filter(Number.isFinite)
  const gap = values.length > 1 ? Math.max(...values) - Math.min(...values) : null
  const ordered = [...data.cities].sort((a, b) => {
    const alphabetic = a.city_name.localeCompare(b.city_name, lang)
    return sort === 'aqi' ? (a.avg_aqi ?? Infinity) - (b.avg_aqi ?? Infinity) || alphabetic : alphabetic
  })
  return <main className="analysis-stack">
    <div className="kpi-grid kpi-grid-three">
      <Card label={t('kpi.cities')} value={formatValue(data.cities.length, lang)} icon="pin" />
      <Card label={t('compare.spread')} value={formatValue(gap, lang, { maximumFractionDigits: 3 })} icon="trend" note={t('compare.spreadNote')} />
      <Card label={t('kpi.count')} value={formatValue(data.kpis.nb_mesures, lang)} icon="layers" />
    </div>
    <div className="analysis-pair comparison-layout">
      <Panel title={t('compare.barTitle')} subtitle={period} icon="chart">
        <label className="sort-control">{t('compare.sort')} <select value={sort} onChange={event => setSort(event.target.value)}>
          <option value="aqi">{t('compare.orderAqi')}</option><option value="name">{t('compare.orderName')}</option>
        </select></label>
        <BarCities cities={ordered} selected={active} onSelect={selection} />
      </Panel>
      <Panel title={t('overview.recap')} subtitle={period} icon="layers">
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th scope="col">{t('table.city')}</th><th scope="col">{t('chart.aqiAvg')}</th><th scope="col">{t('table.measurements')}</th></tr></thead>
            <tbody>{ordered.map(row => <tr key={row.city_name} className={active === row.city_name ? 'data-selected' : undefined}>
              <th scope="row"><button className="table-city" aria-pressed={active === row.city_name} onClick={() => selection(row.city_name)}><i style={{ background: cityColor(row.city_name, theme) }} />{row.city_name}</button></th>
              <td>{row.avg_aqi == null ? t('data.unavailable') : formatValue(row.avg_aqi, lang, { maximumFractionDigits: 3 })}</td>
              <td>{formatValue(row.nb_mesures, lang)}</td>
            </tr>)}</tbody>
          </table>
        </div>
      </Panel>
    </div>
    <Panel title={t('compare.concentrations')} subtitle={t('compare.concentrationNote')} icon="nodes">
      <div className="chart-legend">{data.pollutants.map(({ city_name }) => <span key={city_name}><i style={{ background: cityColor(city_name, theme) }} />{city_name}</span>)}</div>
      <StackedPollutants rows={data.pollutants} />
    </Panel>
    <div className="analysis-pair">
      <Panel title={t('home.sourceTitle')} subtitle={t('home.sourceSubtitle')} icon="chart">
        <DonutCityShare cities={data.cities} />
      </Panel>
      <Panel title={t('compare.glossTitle')} icon="book">
        <dl className="glossary-list">{Object.entries(pollutantLabels).map(([key, label]) => <div key={key}><dt>{label}</dt><dd>{t('pollutants.' + glossaryKeys[key] + '.desc')}</dd></div>)}</dl>
        <ChartWhy>{t('overview.methodText')}</ChartWhy>
      </Panel>
    </div>
  </main>
}
