import Card from './Card'
import { useLang } from '../context/LanguageContext'
import { formatValue } from '../lib/observations'

export default function QualityCards({ kpis, cities }) {
  const { t, lang } = useLang()
  return <div className="kpi-grid kpi-grid-three">
    <Card label={t('kpi.missing')} value={kpis.missing_pct == null ? null : formatValue(kpis.missing_pct / 100, lang, { style: 'percent', maximumFractionDigits: 2 })} icon="check" note={t('kpi.missingNote')} kind="missing" />
    <Card label={t('kpi.interpolated')} value={formatValue(kpis.nb_interpolated, lang)} icon="layers" />
    <Card label={t('kpi.cities')} value={formatValue(cities.length, lang)} icon="pin" />
  </div>
}
