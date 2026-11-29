import { useFilters } from '../context/FilterContext'
import { useLang } from '../context/LanguageContext'
import Icon from './layout/Icon'

export default function CitySelect({ cities, label }) {
  const { city, setCity } = useFilters()
  const { t, lang } = useLang()
  const names = [...new Set([...cities.map(row => row.city_name), city === 'all' ? null : city].filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, lang))

  return <label className="filter-control">
    <Icon name="pin" />
    <span className="sr-only">{label ?? t('filters.city')}</span>
    <select value={city} onChange={event => setCity(event.target.value)}>
      <option value="all">{t('city.all')}</option>
      {names.map(name => <option key={name} value={name}>{name}</option>)}
    </select>
  </label>
}
