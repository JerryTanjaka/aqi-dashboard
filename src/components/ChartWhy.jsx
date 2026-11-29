import { useLang } from '../context/LanguageContext'

export default function ChartWhy({ children, label }) {
  const { t } = useLang()
  return <details className="method">
    <summary>{label ?? t('overview.method')}</summary>
    <p>{children}</p>
  </details>
}
