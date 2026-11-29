import { useState } from 'react'
import { useFilters } from '../../context/FilterContext'
import { useLang } from '../../context/LanguageContext'
import { useTheme } from '../../context/ThemeContext'
import { cityColor } from '../../lib/theme'
import { formatValue } from '../../lib/observations'
import geojson from '../../data/madagascar.json'

const rings = geojson.features.flatMap(({ geometry }) => geometry.type === 'MultiPolygon' ? geometry.coordinates.flat() : geometry.coordinates)
const coords = rings.flat()
const west = Math.min(...coords.map(([lon]) => lon))
const north = Math.max(...coords.map(([, lat]) => lat))
const south = Math.min(...coords.map(([, lat]) => lat))
const scale = 345 / (north - south)
const longitudeScale = scale * Math.cos((north + south) * Math.PI / 360)
const project = (lon, lat) => [26 + (lon - west) * longitudeScale, 16 + (north - lat) * scale]
const path = rings.map(ring => ring.map(([lon, lat], i) => (i ? 'L' : 'M') + project(lon, lat).map(n => n.toFixed(2)).join(' ')).join(' ') + 'Z').join(' ')

export default function MadagascarMap({ cities, selected, onSelect, period, canFilter = true, atlas = false }) {
  const { setCity, city: filter } = useFilters()
  const { t, lang } = useLang()
  const { theme } = useTheme()
  const [ownSelection, setOwnSelection] = useState(null)
  const select = onSelect ?? setOwnSelection
  const active = selected === undefined ? ownSelection : selected
  const current = cities.find(row => row.city_name === active)
  const mappable = cities.filter(row => row.lat != null && row.lon != null && Number.isFinite(Number(row.lat)) && Number.isFinite(Number(row.lon)))
  const points = mappable.map(row => ({ row, at: project(Number(row.lon), Number(row.lat)) })).sort((a, b) => a.at[1] - b.at[1])
  let labelY = -40
  return <div className={atlas ? 'map-instrument atlas-map' : 'map-instrument'}>
    <svg className="territory-map" viewBox={atlas ? '-70 0 435 378' : '0 0 320 378'} aria-label={t('overview.mapTitle')}>
      {atlas && <g className="map-graticule" aria-hidden="true">
        {[42, 44, 46, 48, 50, 52, 54, 56].map(longitude => {
          const [x] = project(longitude, north)
          return <g key={longitude}><path d={`M${x} 12V361`} /><text x={x} y="375" textAnchor="middle">{longitude}°E</text></g>
        })}
        {[-12, -14, -16, -18, -20, -22, -24, -26].map(latitude => {
          const [, y] = project(west, latitude)
          return <g key={latitude}><path d={`M-46 ${y}H360`} /><text x="-51" y={y + 3} textAnchor="end">{-latitude}°S</text></g>
        })}
        <path className="map-north" d="M334 49V29m-4 6 4-6 4 6" />
        <text x="334" y="22" textAnchor="middle">N</text>
      </g>}
      <path d={path} fill="var(--map-land)" stroke="var(--map-stroke)" strokeWidth=".8" strokeLinejoin="round" fillRule="evenodd" />
      {points.map(({ row, at: [x, y] }) => {
        const name = row.city_name
        const value = formatValue(row.avg_aqi, lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        const color = row.avg_aqi == null ? 'var(--muted)' : cityColor(name, atlas ? 'dark' : theme)
        const isActive = current?.city_name === name
        const textX = Math.min(212, x + 16)
        const maxChars = Math.floor((320 - textX - 2) / 6.7)
        const displayName = name.length > maxChars ? name.slice(0, maxChars - 1) + '…' : name
        labelY = Math.min(350, Math.max(y - 5, labelY + 33))
        return <g key={name} tabIndex={0} role="button" aria-pressed={isActive} aria-controls={atlas ? 'atlas-city-detail' : undefined} aria-label={name + ', ' + (row.avg_aqi == null ? t('data.unavailable') : value + ' AQI')} className="map-site" style={{ '--city-color': color }}
          onClick={() => select(isActive ? null : name, 'pointer')} onKeyDown={event => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); select(isActive ? null : name, 'keyboard') } }}>
          <title>{[name, 'AQI ' + value, formatValue(row.nb_mesures, lang) + ' ' + t('table.measurements').toLowerCase(), period].filter(Boolean).join(' · ')}</title>
          <path d={`M${x} ${y}L${textX - 4} ${labelY + 2}`} className="map-leader" />
          <circle cx={x} cy={y} r="15" fill="transparent" />
          <circle cx={x} cy={y} r="11" className="map-focus" />
          <circle cx={x} cy={y} r="7" className="map-dot" />
          <text x={textX} y={labelY} className="map-name">{displayName}</text>
          <text x={textX} y={labelY + 14} className="map-value">{value}</text>
        </g>
      })}
    </svg>
    <p className="map-caption">{t(atlas ? 'atlas.aqi' : 'overview.mapLegend')}</p>
    {!mappable.length && <p className="text-muted">{t('data.empty')}</p>}
    {current && !atlas && <div className="insight" aria-live="polite">
      <strong>{current.city_name}</strong>
      <p>{t('chart.aqiAvg')} {formatValue(current.avg_aqi, lang, { maximumFractionDigits: 2 })} · {formatValue(current.nb_mesures, lang)} {t('table.measurements').toLowerCase()}</p>
      {period && <p>{period}</p>}
      <div className="mt-2 flex flex-wrap gap-3">
        {canFilter && filter !== current.city_name && <button className="text-action" onClick={() => setCity(current.city_name)}>{t('overview.filterCity')}</button>}
        {canFilter && filter !== 'all' && <button className="text-action" onClick={() => { setCity('all'); select(null) }}>{t('city.all')}</button>}
      </div>
    </div>}
  </div>
}
