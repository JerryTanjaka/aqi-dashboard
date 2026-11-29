import { useEffect, useRef, useState } from 'react'
import { useLang } from '../../context/LanguageContext'
import { useFilters } from '../../context/FilterContext'
import { formatValue } from '../../lib/observations'
import { cityColor } from '../../lib/theme'
import { loadCities } from '../../lib/api'
import useAnalysis from '../../lib/useAnalysis'
import { cityPhotos } from '../../data/cityPhotos'
import KpiCards from '../KpiCards'
import MadagascarMap from '../charts/MadagascarMap'
import Icon from './Icon'

const referencePhoto = cityPhotos.Antananarivo

export function AtlasPhotoCredit({ photo = referencePhoto }) {
  const { t } = useLang()
  return <>{t('atlas.photoCredit')}{' '}
    <a href={`https://commons.wikimedia.org/wiki/File:${photo.file}`}>{photo.author}</a>{' '}
    · <a href={`https://creativecommons.org/licenses/by-sa/${photo.license}/`}>CC BY-SA {photo.license}</a>{' '}
    · {t('atlas.photoModified')}
  </>
}

// `loading` affiche la même structure avec des emplacements vides : le texte fixe, le contour de l'île
// et les crédits restent visibles, seules les valeurs issues de l'API sont remplacées.
export default function AtlasFeature({ kpis, cities, period, selected, onSelect, canFilter, dataParams, cityOptions, loading = false }) {
  const { t, lang } = useLang()
  const { city: cityFilter, setCity } = useFilters()
  const [localSelection, setLocalSelection] = useState(null)
  const [hovered, setHovered] = useState(null)
  const detail = useRef(null)
  const feature = useRef(null)
  const reveal = useRef(false)
  const { city: scopedCity, from, to } = dataParams
  const atlas = useAnalysis(loadCities, scopedCity && (from || to) ? { from, to } : null)
  const mapCities = scopedCity ? atlas.data ?? (!from && !to ? cityOptions : cities) : cities
  const localCity = localSelection && localSelection.scope === scopedCity ? localSelection.name : scopedCity
  const active = mapCities.find(row => row.city_name === (selected === undefined ? localCity : selected))
  // Pendant le chargement, la ville filtrée est déjà connue : sa fiche et sa photo sont posées d'emblée.
  const previewName = active?.city_name ?? (loading && cityFilter !== 'all' ? cityFilter : null)
  const photo = previewName ? cityPhotos[previewName] : null
  const heroPhoto = photo ?? referencePhoto
  const byName = new Map(mapCities.map(row => [row.city_name, row]))
  const cityNames = mapCities.map(row => row.city_name).sort((a, b) => a.localeCompare(b, lang))
  const activeIndex = cityNames.indexOf(active?.city_name)
  const noOtherCity = cityNames.length <= 1 && activeIndex >= 0

  function selectCity(name, input) {
    reveal.current = Boolean(name && input === 'pointer')
    if (onSelect) onSelect(name)
    else setLocalSelection({ scope: scopedCity, name })
  }

  useEffect(() => {
    if (!active || !reveal.current) return
    reveal.current = false
    if (!matchMedia('(max-width: 767px)').matches) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    detail.current?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'instant' : 'smooth' })
  }, [active?.city_name])

  function changeCity(direction, event) {
    const nextIndex = activeIndex < 0
      ? direction > 0 ? 0 : cityNames.length - 1
      : (activeIndex + direction + cityNames.length) % cityNames.length
    selectCity(cityNames[nextIndex], event.detail ? 'pointer' : 'keyboard')
  }

  function closeCity() {
    const focusTarget = feature.current?.querySelector('.map-site[aria-pressed="true"]')
      ?? feature.current?.querySelector('.atlas-city-option[aria-pressed="true"]')
    focusTarget?.focus({ preventScroll: true })
    selectCity(null)
  }

  return <section ref={feature} className="atlas-feature" aria-labelledby="atlas-title" aria-busy={loading || undefined}>
    <div className="feature-backdrop" aria-hidden="true">
      <img key={active?.city_name ?? 'reference'} src={heroPhoto.src} srcSet={heroPhoto.srcSet} sizes="(max-width: 767px) 100vw, 50vw" width={heroPhoto.width} height={heroPhoto.height} alt="" decoding="async" fetchPriority="high" />
    </div>
    <div className="feature-copy">
      <p className="feature-kicker">{t('layout.observatory')}</p>
      <h1 id="atlas-title">{t('atlas.titleLine')}<br />{t('atlas.placeLine')}</h1>
      <p className="feature-description">{t('atlas.intro')}</p>
      <div className="feature-links">
        <a href="#observations">{t('atlas.explore')} <span aria-hidden="true">↓</span></a>
        <a href="#sources">{t('sources.title')}</a>
      </div>
    </div>
    <KpiCards kpis={kpis} period={period ?? t('overview.periodMissing')} feature loading={loading} />
    <div className="feature-map">
      <div className="feature-map-head">
        <p className="feature-map-title">{t('atlas.map')}</p>
        <p className="feature-map-period">{loading ? <span className="skeleton" /> : period ?? t('map.hint')}</p>
      </div>
      <div className="feature-map-body">
        <MadagascarMap cities={mapCities} period={period} selected={active?.city_name ?? null} hovered={hovered} onHover={setHovered} onSelect={selectCity} loading={loading} />
        {loading && <div className="atlas-city-nav" aria-hidden="true">
          <div className="atlas-city-nav-heading"><h2>{t('map.cities')}</h2>
            <div className="atlas-city-paging"><button type="button" disabled><Icon name="chevronLeft" size={17} /></button><button type="button" disabled><Icon name="chevronRight" size={17} /></button></div>
          </div>
          <ul className="atlas-city-list">
            {Array.from({ length: 5 }, (_, i) => <li key={i}><span className="atlas-city-option skeleton-row"><i /><span className="skeleton" /><span className="skeleton" /></span></li>)}
          </ul>
          <p className="atlas-map-legend">{t('map.legend')}</p>
        </div>}
        {cityNames.length > 0 && <div className="atlas-city-nav" role="group" aria-labelledby="atlas-city-nav-title">
          <div className="atlas-city-nav-heading">
            <h2 id="atlas-city-nav-title">{t('map.cities')}</h2>
            <div className="atlas-city-paging">
              {activeIndex >= 0 && <span aria-hidden="true">{activeIndex + 1} / {cityNames.length}</span>}
              <button type="button" disabled={noOtherCity} aria-controls="atlas-city-detail" aria-label={t('atlas.prevCity')} title={t('atlas.prevCity')} onClick={event => changeCity(-1, event)}>
                <Icon name="chevronLeft" size={17} />
              </button>
              <button type="button" disabled={noOtherCity} aria-controls="atlas-city-detail" aria-label={t('atlas.nextCity')} title={t('atlas.nextCity')} onClick={event => changeCity(1, event)}>
                <Icon name="chevronRight" size={17} />
              </button>
            </div>
          </div>
          <ul className="atlas-city-list">
            {cityNames.map(name => {
              const row = byName.get(name)
              return <li key={name}><button className="atlas-city-option" type="button" aria-controls="atlas-city-detail"
                aria-pressed={active?.city_name === name} data-hovered={hovered === name || undefined}
                onMouseEnter={() => setHovered(name)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(name)} onBlur={() => setHovered(null)}
                onClick={event => selectCity(name, event.detail ? 'pointer' : 'keyboard')}>
                <i aria-hidden="true" style={{ backgroundColor: cityColor(name, 'dark') }} />
                <span className="atlas-city-name">{name}</span>
                <strong>{formatValue(row?.avg_aqi, lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
              </button></li>
            })}
          </ul>
          <p className="atlas-map-legend">{t('map.legend')}</p>
        </div>}
      </div>
      {atlas.error && <p className="atlas-data-status">{t('beginner.mapIncomplete')}{' '}<button type="button" onClick={atlas.retry}>{t('data.retry')}</button></p>}
    </div>
    <div className="feature-city" ref={detail} id="atlas-city-detail">
      <div className="sr-only" aria-live="polite">{active?.city_name ?? ''}</div>
      {previewName ? <div className="city-preview" data-city={previewName} aria-hidden={loading || undefined}>
        <div className="city-preview-data">
          <h2>{previewName}</h2>
          <button className="city-preview-close" onClick={closeCity} disabled={loading} aria-label={t('atlas.closeCity')}><Icon name="close" size={17} /></button>
          <dl className="city-preview-metrics">
            <div><dt>{t('chart.aqiAvg')}</dt><dd>{loading ? <span className="skeleton" /> : formatValue(active.avg_aqi, lang, { maximumFractionDigits: 2 })}</dd></div>
            <div><dt>{t('table.measurements')}</dt><dd>{loading ? <span className="skeleton" /> : formatValue(active.nb_mesures, lang)}</dd></div>
          </dl>
          {photo && <p className="feature-credit"><span className="sr-only">{t(photo.description)}. </span><AtlasPhotoCredit photo={photo} /></p>}
          {loading && <button disabled>{t('city.all')}</button>}
          {active && canFilter && cityFilter !== active.city_name && <button onClick={() => setCity(active.city_name)}>{t('overview.filterCity')}</button>}
          {active && canFilter && cityFilter !== 'all' && <button onClick={() => { setCity('all'); selectCity(null) }}>{t('city.all')}</button>}
        </div>
      </div> : <figure className="feature-location">
        <figcaption><strong>{t('atlas.location')}</strong><span>{t('atlas.placesHint')}</span><span className="feature-credit"><AtlasPhotoCredit photo={referencePhoto} /></span></figcaption>
      </figure>}
    </div>
  </section>
}
