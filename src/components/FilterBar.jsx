import { useEffect, useRef } from 'react'
import { PRESETS, useFilters } from '../context/FilterContext'
import { useLang } from '../context/LanguageContext'
import Icon from './layout/Icon'
import CitySelect from './CitySelect'

export default function FilterBar({ cities, latest, showCity = true }) {
  const { city, presetId, applyPreset, from, to, setCustom, reset, validDates } = useFilters()
  const { t, lang } = useLang()
  const filters = useRef(null)
  useEffect(() => {
    const desktop = matchMedia('(min-width: 768px)')
    const sync = () => { filters.current.open = desktop.matches }
    sync()
    desktop.addEventListener('change', sync)
    return () => desktop.removeEventListener('change', sync)
  }, [])
  const formatDate = new Intl.DateTimeFormat(lang, { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'UTC' })
  const fields = [
    { key: 'from', value: from, setValue: value => setCustom(value, to) },
    { key: 'to', value: to, setValue: value => setCustom(from, value) },
  ]
  return <details open ref={filters} className="filter-wrap">
    <summary>{t('filters.title')}</summary>
    <div className="filter-bar">
      {showCity && <CitySelect cities={cities} />}
      <div className="filter-presets" role="group" aria-label={t('filters.period')} title={t('filters.anchor')}>
        {[...PRESETS.slice(1), PRESETS[0]].map(({ id, days }) => <button key={id} disabled={Boolean(days && !latest)} aria-pressed={presetId === id} onClick={() => applyPreset(id)}>{t('preset.' + id)}</button>)}
      </div>
      <div className="filter-dates">
        <Icon name="calendar" size={17} />
        {fields.map(({ key, value, setValue }) => <label key={key}>
          {t('filters.' + key)}
          <span className="date-field">
            <input type="date" className={value ? 'has-value' : undefined} value={value} aria-invalid={!validDates} onChange={event => setValue(event.target.value)} />
            {value && <span aria-hidden="true" className="date-display">{formatDate.format(new Date(value))}</span>}
          </span>
        </label>)}
      </div>
      <button className="filter-reset" aria-label={t('action.reset')} title={t('action.reset')} disabled={city === 'all' && !from && !to} onClick={reset}><Icon name="reset" size={18} /></button>
      {latest && <p className="observation-date">{t('data.last')} <time dateTime={latest}>{new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(latest))}</time></p>}
      {!validDates && <p className="basis-full text-bad" role="alert">{t('filters.invalid')}</p>}
    </div>
  </details>
}
