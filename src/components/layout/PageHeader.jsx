import { useLang } from '../../context/LanguageContext'

export default function PageHeader({ page }) {
  const { t } = useLang()
  return <header className="page-header">
    <h1>{page === 'overview' ? t('atlas.heading') : t('tab.' + page)}</h1>
    <p>{t('intro.' + page)}</p>
  </header>
}
