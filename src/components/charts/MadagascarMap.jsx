import { useLang } from '../../context/LanguageContext'
import { cityColor, matrixText } from '../../lib/theme'
import { formatValue } from '../../lib/observations'
import geojson from '../../data/madagascar.json'

// Projection équirectangulaire corrigée de la latitude moyenne (suffisante à cette échelle).
const rings = geojson.features.flatMap(({ geometry }) => geometry.type === 'MultiPolygon' ? geometry.coordinates.flat() : geometry.coordinates)
const coords = rings.flat()
const west = Math.min(...coords.map(([lon]) => lon))
const east = Math.max(...coords.map(([lon]) => lon))
const north = Math.max(...coords.map(([, lat]) => lat))
const south = Math.min(...coords.map(([, lat]) => lat))
const scale = 345 / (north - south)
const longitudeScale = scale * Math.cos((north + south) * Math.PI / 360)
const project = (lon, lat) => [26 + (lon - west) * longitudeScale, 16 + (north - lat) * scale]
const path = rings.map(ring => ring.map(([lon, lat], i) => (i ? 'L' : 'M') + project(lon, lat).map(n => n.toFixed(1)).join(' ')).join(' ') + 'Z').join(' ')
const centerX = (project(west, north)[0] + project(east, north)[0]) / 2

const VIEW = { x: -66, y: 0, w: 380, h: 380 }
const FRAME = { left: -36, right: 300, top: 8, bottom: 362 }
const KM = scale / 111.32
const SCALE_KM = 200
const CHAR = 6.6

// Placement glouton des étiquettes : côté opposé au centre de l'île, puis petits décalages verticaux
// jusqu'à ne plus chevaucher ni un point ni une étiquette déjà placée.
function placeLabels(points) {
  const obstacles = points.map(({ at: [x, y] }) => ({ x0: x - 8, x1: x + 8, y0: y - 8, y1: y + 8 }))
  const placed = []
  const hits = box => [...obstacles, ...placed.map(label => label.box)].some(o => box.x0 < o.x1 && box.x1 > o.x0 && box.y0 < o.y1 && box.y1 > o.y0)
  const inside = box => box.x0 >= VIEW.x + 2 && box.x1 <= VIEW.x + VIEW.w - 2
  for (const point of points) {
    const [x, y] = point.at
    const width = point.name.length * CHAR + 4
    const make = (side, dy) => {
      const lx = side === 'right' ? x + 12 : x - 12
      const cy = y + dy
      return { side, dy, lx, ly: cy + 4, box: { x0: side === 'right' ? lx - 2 : lx - width, x1: side === 'right' ? lx + width : lx + 2, y0: cy - 9, y1: cy + 7 } }
    }
    const sides = x >= centerX ? ['right', 'left'] : ['left', 'right']
    let choice = null
    for (const dy of [0, -12, 12, -22, 22, 32, -32]) {
      choice = sides.map(side => make(side, dy)).find(candidate => inside(candidate.box) && !hits(candidate.box))
      if (choice) break
    }
    placed.push({ ...(choice ?? make(sides[0], 0)), point })
  }
  return placed
}

export default function MadagascarMap({ cities, selected, onSelect, hovered, onHover, period, loading = false }) {
  const { t, lang } = useLang()
  const mappable = cities.filter(row => row.lat != null && row.lon != null && Number.isFinite(Number(row.lat)) && Number.isFinite(Number(row.lon)))
  const points = mappable
    .map(row => ({ row, name: row.city_name, at: project(Number(row.lon), Number(row.lat)) }))
    .sort((a, b) => a.at[1] - b.at[1])
  const labels = placeLabels(points)
  const emphasis = name => name === selected || name === hovered
  // Les villes mises en avant sont dessinées en dernier pour passer au-dessus.
  const ordered = [...labels].sort((a, b) => Number(emphasis(a.point.name)) - Number(emphasis(b.point.name)))
  const scaleWidth = SCALE_KM * KM
  const someEmphasis = Boolean(hovered) && labels.some(label => label.point.name === hovered)

  return <div className="map-instrument atlas-map">
    <svg className="territory-map" viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} aria-label={t('overview.mapTitle')} data-focus={someEmphasis || undefined}>
      <defs>
        <linearGradient id="map-land-atlas" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="var(--map-land-hi, var(--map-land))" />
          <stop offset="1" stopColor="var(--map-land)" />
        </linearGradient>
      </defs>
      <g className="map-graticule" aria-hidden="true">
        {[42, 44, 46, 48, 50, 52, 54].map(longitude => {
          const [x] = project(longitude, north)
          if (x < FRAME.left || x > FRAME.right) return null
          return <g key={longitude}><path d={`M${x.toFixed(1)} ${FRAME.top}V${FRAME.bottom}`} /><text x={x} y={FRAME.bottom + 12} textAnchor="middle">{longitude}°E</text></g>
        })}
        {[-12, -14, -16, -18, -20, -22, -24].map(latitude => {
          const [, y] = project(west, latitude)
          return <g key={latitude}><path d={`M${FRAME.left} ${y.toFixed(1)}H${FRAME.right}`} /><text x={FRAME.left - 5} y={y + 3} textAnchor="end">{-latitude}°S</text></g>
        })}
      </g>
      <text className="map-ocean" transform="translate(-14 214) rotate(-90)" textAnchor="middle" aria-hidden="true">{t('map.mozambique')}</text>
      <text className="map-ocean" x="246" y="262" textAnchor="middle" aria-hidden="true">{t('map.indianOcean')}</text>
      <path d={path} className="map-shore" fill="none" strokeWidth="7" strokeLinejoin="round" aria-hidden="true" />
      <path d={path} className="map-land" fill="url(#map-land-atlas)" strokeWidth=".9" strokeLinejoin="round" fillRule="evenodd" />
      <g className="map-north" aria-hidden="true">
        <path d="M286 44V24m-4 7 4-7 4 7" />
        <text x="286" y="17" textAnchor="middle">N</text>
      </g>
      <g className="map-scale" aria-label={`${SCALE_KM} km`}>
        <path d={`M${FRAME.right - scaleWidth} 340v4h${scaleWidth}v-4M${FRAME.right - scaleWidth / 2} 342v2`} />
        <text x={FRAME.right - scaleWidth} y="335" textAnchor="middle">0</text>
        <text x={FRAME.right} y="335" textAnchor="end">{SCALE_KM} km</text>
      </g>
      {ordered.map(({ point: { row, name, at: [x, y] }, side, dy, lx, ly }) => {
        const hasValue = Number.isFinite(row.avg_aqi)
        const value = formatValue(row.avg_aqi, lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        const color = hasValue ? cityColor(name, 'dark') : '#7d9aa1'
        const isActive = selected === name
        const strong = emphasis(name)
        const badgeWidth = value.length * 6.4 + 12
        const badgeX = side === 'right' ? lx : lx - badgeWidth
        const label = name + ', ' + (hasValue ? value + ' AQI' : t('data.unavailable'))
        const toggle = input => onSelect?.(isActive ? null : name, input)
        return <g key={name} tabIndex={0} role="button" aria-pressed={isActive} aria-controls="atlas-city-detail" aria-label={label}
          className="map-site" data-emphasis={strong || undefined} data-missing={!hasValue || undefined} style={{ '--city-color': color }}
          onClick={() => toggle('pointer')} onKeyDown={event => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); toggle('keyboard') } }}
          onMouseEnter={() => onHover?.(name)} onMouseLeave={() => onHover?.(null)} onFocus={() => onHover?.(name)} onBlur={() => onHover?.(null)}>
          <title>{[name, hasValue ? 'AQI ' + value : t('data.unavailable'), formatValue(row.nb_mesures, lang) + ' ' + t('table.measurements').toLowerCase(), period].filter(Boolean).join(' · ')}</title>
          {dy !== 0 && <path className="map-leader" d={`M${x} ${y}L${side === 'right' ? lx - 3 : lx + 3} ${ly - 4}`} />}
          <circle cx={x} cy={y} r="16" fill="transparent" />
          {isActive && <circle cx={x} cy={y} r="9" className="map-pulse" />}
          <circle cx={x} cy={y} r="11" className="map-focus" />
          <circle cx={x} cy={y} r="5.5" className="map-dot" />
          <text x={lx} y={ly} textAnchor={side === 'right' ? 'start' : 'end'} className="map-name">{name}</text>
          {strong && hasValue && <g className="map-badge">
            <rect x={badgeX} y={ly + 5} width={badgeWidth} height="16" rx="4" fill={color} />
            <text x={badgeX + badgeWidth / 2} y={ly + 16.5} textAnchor="middle" fill={matrixText(color)}>{value}</text>
          </g>}
        </g>
      })}
    </svg>
    {!mappable.length && !loading && <p className="text-muted">{t('data.empty')}</p>}
  </div>
}
