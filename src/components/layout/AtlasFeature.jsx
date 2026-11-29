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

function CityPhoto({ photo }) {
  const { t } = useLang()
  const [status, setStatus] = useState('loading')
  return <figure className="city-photo">
    {status === 'error' ? <p className="city-photo-fallback">{t('atlas.photoUnavailable')}</p>
      : <div className="city-photo-frame">
        <img src={photo.src} width={photo.width} height={photo.height} alt={t(photo.description)}
          decoding="async" data-loaded={status === 'loaded'}
          onLoad={() => setStatus('loaded')} onError={() => setStatus('error')} />
      </div>}
    <figcaption><AtlasPhotoCredit photo={photo} /></figcaption>
  </figure>
}

export default function AtlasFeature({ kpis, cities, period, selected, onSelect, canFilter, dataParams, cityOptions }) {
  const { t, lang } = useLang()
  const { city: cityFilter, setCity } = useFilters()
  const [localSelection, setLocalSelection] = useState(null)
  const detail = useRef(null)
  const feature = useRef(null)
  const reveal = useRef(false)
  const { city: scopedCity, from, to } = dataParams
  const atlas = useAnalysis(loadCities, scopedCity && (from || to) ? { from, to } : null)
  const mapCities = scopedCity ? atlas.data ?? (!from && !to ? cityOptions : cities) : cities
  const localCity = localSelection && localSelection.scope === scopedCity ? localSelection.name : scopedCity
  const active = mapCities.find(row => row.city_name === (selected === undefined ? localCity : selected))
  const photo = active ? cityPhotos[active.city_name] : null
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

  return <section ref={feature} className="atlas-feature" aria-labelledby="atlas-title">
    <div className="feature-copy">
      <p className="feature-kicker">{t('layout.observatory')}</p>
      <h1 id="atlas-title">{t('atlas.titleLine')}<br />{t('atlas.placeLine')}</h1>
      <p className="feature-description">{t('atlas.intro')}</p>
      <div className="feature-links">
        <a href="#observations">{t('atlas.explore')} <span aria-hidden="true">↓</span></a>
        <a href="#sources">{t('sources.title')}</a>
      </div>
    </div>
    <KpiCards kpis={kpis} period={period ?? t('overview.periodMissing')} feature />
    <div className="feature-map">
      <p className="feature-map-title">{t('atlas.map')}</p>
      <MadagascarMap cities={mapCities} period={period} selected={active?.city_name ?? null} onSelect={selectCity} atlas />
      {atlas.error && <p className="atlas-data-status">{t('beginner.mapIncomplete')}{' '}<button type="button" onClick={atlas.retry}>{t('data.retry')}</button></p>}
      {cityNames.length > 0 && <div className="atlas-city-nav" role="group" aria-labelledby="atlas-city-nav-title">
        <div className="atlas-city-nav-heading">
          <h2 id="atlas-city-nav-title">{t('atlas.chooseCity')}</h2>
          <div className="atlas-city-paging">
            {activeIndex >= 0 && <span aria-hidden="true">{activeIndex + 1} / {cityNames.length}</span>}
            <button type="button" disabled={noOtherCity} aria-controls="atlas-city-detail" aria-label={t('atlas.prevCity')} title={t('atlas.prevCity')} onClick={event => changeCity(-1, event)}>
              <Icon name="chevronLeft" size={19} />
            </button>
            <button type="button" disabled={noOtherCity} aria-controls="atlas-city-detail" aria-label={t('atlas.nextCity')} title={t('atlas.nextCity')} onClick={event => changeCity(1, event)}>
              <Icon name="chevronRight" size={19} />
            </button>
          </div>
        </div>
        <ul className="atlas-city-list">
          {cityNames.map(name => <li key={name}><button className="atlas-city-option" type="button" aria-controls="atlas-city-detail"
            aria-pressed={active?.city_name === name} onClick={event => selectCity(name, event.detail ? 'pointer' : 'keyboard')}>
            <i aria-hidden="true" style={{ backgroundColor: cityColor(name, 'dark') }} />{name}
          </button></li>)}
        </ul>
      </div>}
    </div>
    <div className="feature-city" ref={detail} id="atlas-city-detail">
      <div className="sr-only" aria-live="polite">{active?.city_name ?? ''}</div>
      {active ? <div className="city-preview" data-city={active.city_name}>
        {photo && <CityPhoto key={active.city_name} photo={photo} />}
        <div className="city-preview-data">
          <h2>{active.city_name}</h2>
          <button className="city-preview-close" onClick={closeCity} aria-label={t('atlas.closeCity')}><Icon name="close" size={17} /></button>
          <dl className="city-preview-metrics">
            <div><dt>{t('chart.aqiAvg')}</dt><dd>{formatValue(active.avg_aqi, lang, { maximumFractionDigits: 2 })}</dd></div>
            <div><dt>{t('table.measurements')}</dt><dd>{formatValue(active.nb_mesures, lang)}</dd></div>
          </dl>
          {canFilter && cityFilter !== active.city_name && <button onClick={() => setCity(active.city_name)}>{t('overview.filterCity')}</button>}
          {canFilter && cityFilter !== 'all' && <button onClick={() => { setCity('all'); selectCity(null) }}>{t('city.all')}</button>}
        </div>
      </div> : <figure className="feature-location">
        <img src={referencePhoto.src} width="110" height="48" alt="" />
        <figcaption><strong>{t('atlas.location')}</strong><span>{t('atlas.placesHint')}</span></figcaption>
      </figure>}
    </div>
  </section>
}
