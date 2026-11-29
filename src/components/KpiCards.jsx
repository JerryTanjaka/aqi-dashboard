import Card from './Card'
import { useLang } from '../context/LanguageContext'

export default function KpiCards({ kpis, period, feature = false, loading = false }) {
  const { t, lang } = useLang()
  const number = (value, digits) => value == null ? null : new Intl.NumberFormat(lang, digits).format(value)
  if (loading) kpis = {}
  return <div className={feature ? 'kpi-grid feature-kpis' : 'kpi-grid'}>
    <Card label={t('kpi.avg')} value={number(kpis.avg_aqi, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} icon="air" kind="primary" note={loading ? <span className="skeleton" /> : period} loading={loading} />
    <Card label={t('kpi.max')} value={number(kpis.max_aqi, { maximumFractionDigits: 2 })} icon="trend" kind="maximum" note={t('kpi.maximumNote')} loading={loading} />
    <Card label={t('kpi.count')} value={number(kpis.nb_mesures)} icon="layers" note={t('kpi.measureNote')} loading={loading} />
    <Card label={t('kpi.missing')} value={number(kpis.missing_pct == null ? null : kpis.missing_pct / 100, { style: 'percent', maximumFractionDigits: 1 })} icon="check" kind="missing" note={t('kpi.missingNote')} loading={loading} />
  </div>
}
