import { useLang } from '../context/LanguageContext'
import Icon from './layout/Icon'

export default function ReadingGuide({ topics }) {
  const { t } = useLang()
  return <aside className="reading-guide" aria-label={t('beginner.guide')}>
    <p className="reading-guide-label"><Icon name="book" size={17} />{t('beginner.guide')}</p>
    <dl>
      {topics.map(topic => <div key={topic}><dt>{t('beginner.' + topic + 'Title')}</dt><dd>{t('beginner.' + topic + 'Text')}</dd></div>)}
    </dl>
  </aside>
}
