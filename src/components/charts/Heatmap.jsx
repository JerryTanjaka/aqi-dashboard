import { useLang } from '../../context/LanguageContext'
import { useTheme } from '../../context/ThemeContext'
import { lerpColor, matrixText } from '../../lib/theme'
import { formatValue } from '../../lib/observations'

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const hours = Array.from({ length: 24 }, (_, i) => i)

export default function Heatmap({ rows }) {
  const { t, lang, tDay } = useLang()
  const { theme } = useTheme()
  const valid = rows.filter(row => Number.isFinite(row.avg_aqi))
  if (!valid.length) return <p className="status-box">{t('data.empty')}</p>
  const high = Math.max(...valid.map(row => row.avg_aqi))
  const low = Math.min(...valid.map(row => row.avg_aqi))
  const lookup = new Map(valid.map(row => [row.day_name.trim().toLowerCase() + ':' + row.hour, row.avg_aqi]))
  const fmt = value => formatValue(value, lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const hue = amount => theme === 'dark' ? lerpColor('#15414a', '#4fd8c8', amount) : lerpColor('#eef6f6', '#2f9a98', amount)
  return <>
    <div className="table-scroll" tabIndex={0} role="region" aria-label={t('temporal.heatTitle')}>
      <table className="matrix-table heat-table">
        <caption className="sr-only">{t('temporal.heatTitle')}</caption>
        <thead><tr><th scope="col">{t('visual.day')}</th>{hours.map(hour => <th key={hour} scope="col">{String(hour).padStart(2, '0')}</th>)}</tr></thead>
        <tbody>{days.map(day => <tr key={day}><th scope="row">{tDay(day)}</th>{hours.map(hour => {
          const value = lookup.get(day.toLowerCase() + ':' + hour)
          const intensity = high > low ? (value - low) / (high - low) : .5
          const background = value == null ? null : hue(intensity)
          return <td key={hour} className={value == null ? 'matrix-null' : undefined} title={tDay(day) + ' ' + hour + ':00 · ' + (value == null ? t('data.unavailable') : 'AQI ' + fmt(value))} style={background ? { background, color: matrixText(background) } : undefined}>{value == null ? '—' : fmt(value)}</td>
        })}</tr>)}</tbody>
      </table>
    </div>
    <div className="scale-legend"><strong>{t('chart.aqiAvg')}</strong><span>{fmt(low)}</span><span className="color-scale" aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <i key={i} style={{ background: hue(i / 4) }} />)}</span><span>{fmt(high)}</span><span className="matrix-null">{t('data.unavailable')}</span></div>
  </>
}
