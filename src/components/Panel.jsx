import Icon from './layout/Icon'

export default function Panel({ title, subtitle, children, className = '', icon, action }) {
  return <section className={`aeris-panel ${className}`}>
    <div className="panel-heading">
      {icon && <span className="panel-icon" aria-hidden="true"><Icon name={icon} size={17} /></span>}
      <div className="panel-title"><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
      {action}
    </div>
    {children}
  </section>
}
