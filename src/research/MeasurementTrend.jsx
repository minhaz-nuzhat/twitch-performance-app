import { formatBodyValue, validMeasurementDate } from './bodyMeasurements'

export default function MeasurementTrend({ points, label, unit }) {
  const values = points.filter(point => validMeasurementDate(point.date) && Number.isFinite(point.value))
    .slice().sort((a, b) => a.date.localeCompare(b.date))
  if (values.length < 2) return <p className="rp-empty">{values.length ? 'One dated result. A trend needs at least two different dates.' : 'No dated results yet. A trend will appear after two different measurement dates.'}</p>
  const first = values[0]
  const last = values.at(-1)
  const minimum = Math.min(...values.map(point => point.value))
  const maximum = Math.max(...values.map(point => point.value))
  const padding = Math.max((maximum - minimum) * 0.15, 0.5)
  const low = Math.max(0, minimum - padding)
  const high = maximum + padding
  const start = Date.parse(first.date)
  const duration = Date.parse(last.date) - start
  const positions = values.map(point => ({
    ...point,
    x: 42 + (duration ? (Date.parse(point.date) - start) / duration : 0) * 266,
    y: 120 - (point.value - low) / (high - low) * 104,
  }))
  return <figure className="rp-measurement-chart">
    <svg viewBox="0 0 320 152" role="img" aria-label={`${label}: ${values.length} dated results, from ${formatBodyValue(first.value)} ${unit} on ${first.date} to ${formatBodyValue(last.value)} ${unit} on ${last.date}.`}>
      {[low, (low + high) / 2, high].map(value => {
        const y = 120 - (value - low) / (high - low) * 104
        return <g key={value}><line x1="42" x2="308" y1={y} y2={y} stroke="#303030" /><text x="35" y={y + 4} textAnchor="end" fill="#a8a8ad" fontSize="10">{formatBodyValue(value)}</text></g>
      })}
      <polyline points={positions.map(point => `${point.x},${point.y}`).join(' ')} fill="none" stroke="#f4f4f5" strokeWidth="2" />
      {positions.map(point => <circle key={point.date} cx={point.x} cy={point.y} r="3.5" fill="#e63946"><title>{point.date}: {formatBodyValue(point.value)} {unit}</title></circle>)}
      <text x="42" y="146" fill="#a8a8ad" fontSize="10">{first.date}</text>
      <text x="308" y="146" textAnchor="end" fill="#a8a8ad" fontSize="10">{last.date}</text>
    </svg>
    <figcaption className="rp-muted text-xs">Axis: {formatBodyValue(low)}-{formatBodyValue(high)} {unit}{low > 0 ? ' (not zero-based)' : ''}. Lines connect recorded dates, not daily measurements.</figcaption>
  </figure>
}
