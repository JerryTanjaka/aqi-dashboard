import Icon from './layout/Icon'
import { useLang } from '../context/LanguageContext'

export default function Card({ label, value, note, icon, kind }) {
  const { t } = useLang()
  const unavailable = value == null || value === '—'
  return <div className="aeris-panel kpi-card" data-kind={kind}>
    <p className="kpi-label">{icon && <Icon name={icon} size={23} />}{label}</p>
    <p className="kpi-value">{unavailable ? <><span aria-hidden="true">—</span><span className="sr-only">{t('data.unavailable')}</span></> : value}</p>
    {note && <p className="kpi-note">{note}</p>}
  </div>
}
