import { monthOrder } from '../../lib/theme'
import LineChart from './LineChart'

export default function MonthlyLine({ rows, highlighted }) {
  const series = rows.flatMap(row => {
    const month = monthOrder[row.month_name?.trim()]
    return month && row.year ? [{ ...row, full_date: row.year + '-' + String(month).padStart(2, '0') + '-01' }] : []
  })
  return <LineChart timeseries={series} highlighted={highlighted} monthly />
}
