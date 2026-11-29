import { useLang } from '../context/LanguageContext'

export default function AnalysisState({ error, retry }) {
  const { t } = useLang()
  return error ? <p className="status-box" role="alert">{t('data.error')}{' '}<button onClick={retry}>{t('data.retry')}</button></p>
    : <p className="status-box" role="status">{t('data.loading')}</p>
}
