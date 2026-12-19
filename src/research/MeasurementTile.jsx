import { Activity, ArrowDown, ArrowRight, ArrowUp, Minus } from 'lucide-react'
import { InfoTooltip } from '../components/ui/InfoTooltip'
import { displayNumber } from './mobileTasks'
import { formatGoal, measurementChange } from './measurementChanges'

const tileDate = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: '2-digit', timeZone: 'UTC' })

export function MeasurementChange({ current, previous, goal = null, unit, compact = false }) {
  const result = measurementChange(current, previous, goal)
  const Icon = result.direction === 'up' ? ArrowUp : result.direction === 'down' ? ArrowDown : Minus
  const value = result.change === null ? '--' : `${result.change > 0 ? '+' : ''}${displayNumber(result.change)}`
  const spokenDirection = result.direction === 'up' ? 'Increased' : result.direction === 'down' ? 'Decreased' : result.direction === 'same' ? 'Unchanged' : 'No comparison'
  return <span className={`rp-measurement-change${compact ? ' is-compact' : ''}`} data-tone={result.tone} aria-label={`${spokenDirection}: ${value}${result.change === null ? '' : ` ${unit}`}. ${result.label}.`}>
    <span className="rp-change-number"><Icon size={16} aria-hidden="true" />{value}{result.change !== null && <span className="rp-change-unit">{unit}</span>}</span>
    <span className="rp-change-label">{result.label}</span>
  </span>
}

export default function MeasurementTile({ label, unit, value, date, previousValue, previousDate, goal = null, onOpen, icon: Icon = Activity, info, referenceIds = [], showPreviousValue = false, summary = false, sharedDates = false, children }) {
  const comparison = measurementChange(value, previousValue, goal)
  const accessibleSummary = `${label}: ${displayNumber(value)}${Number.isFinite(value) ? ` ${unit}` : ''}. ${date || 'No dated result'}. ${comparison.change === null ? comparison.label : `Change ${comparison.change > 0 ? '+' : ''}${displayNumber(comparison.change)} ${unit}${previousDate ? ` since ${previousDate}` : ''}. ${comparison.label}`}. View result, history and method.`
  if (summary) return <article className="rp-progress-measure" aria-label={`${label} measurement`}>
    <div className="rp-progress-measure-heading"><strong>{label}</strong><InfoTooltip title={`${label}: measurement method`} text={info} referenceIds={referenceIds}>{children}</InfoTooltip></div>
    <button type="button" className="rp-progress-measure-open" onClick={onOpen} aria-label={`Before ${Number.isFinite(previousValue) ? `${displayNumber(previousValue)} ${unit}` : 'not recorded'}. ${accessibleSummary}`}>
      <span className="rp-progress-values"><span className="rp-progress-before">{Number.isFinite(previousValue) ? displayNumber(previousValue) : '—'}</span><ArrowRight size={17} aria-hidden="true" /><strong>{displayNumber(value)} <small>{unit}</small></strong></span>
      <MeasurementChange current={value} previous={previousValue} goal={goal} unit={unit} compact />
      {!sharedDates && <span className="rp-muted text-xs">{previousDate || 'No earlier result'} → {date || 'No dated result'}</span>}
      <ArrowRight className="rp-progress-drill-arrow" size={18} aria-hidden="true" />
    </button>
  </article>
  return <article className="rp-number-tile" aria-label={`${label} measurement`}>
    <div className="rp-number-heading"><span><Icon size={18} aria-hidden="true" /><strong>{label}</strong></span><InfoTooltip title={`${label}: change and goal`} text={info} referenceIds={referenceIds}>
      <p>Green means closer to the current planned goal; red means further away. Arrows show numerical direction, not whether an increase is automatically good.</p>
      <p>Grey means no change, no goal, no comparison, equal goal distance, or remaining within the goal. Compare like-for-like setups; small fluctuations are not a health verdict.</p>
      <p>{formatGoal(goal, unit)}.</p>
      {goal?.note && <p>Coach note: {goal.note}</p>}
      {goal?.updatedAt && <p>Goal updated: {goal.updatedAt.slice(0, 10)}. Current goal is used for these comparisons, including older observations.</p>}
      {children}
    </InfoTooltip></div>
    <button className={`rp-number-open${Number.isFinite(value) ? '' : ' is-unrecorded'}${showPreviousValue ? ' is-comparison' : ''}`} type="button" onClick={onOpen} aria-label={showPreviousValue ? `Before: ${displayNumber(previousValue)} ${unit}. ${accessibleSummary}` : accessibleSummary}>
      {showPreviousValue && <span className={`rp-number-before${Number.isFinite(previousValue) ? '' : ' is-missing'}`}><span className="rp-comparison-label">Before</span>{Number.isFinite(previousValue) ? displayNumber(previousValue) : '--'}{Number.isFinite(previousValue) && <small>{unit}</small>}</span>}
      <span className={`rp-number-value${Number.isFinite(value) ? '' : ' is-missing'}`}>{showPreviousValue && <span className="rp-comparison-label">Now</span>}{displayNumber(value)}{Number.isFinite(value) && <small>{unit}</small>}</span>
      <MeasurementChange current={value} previous={previousValue} goal={goal} unit={unit} />
      <span className="rp-number-date">{date ? <time dateTime={date} title={date} aria-label={date}>{tileDate.format(new Date(`${date}T12:00:00Z`))}</time> : 'No date'}</span>
      {previousDate && <span className="rp-number-date rp-number-previous">{!showPreviousValue && 'vs '}<time dateTime={previousDate} title={previousDate} aria-label={previousDate}>{tileDate.format(new Date(`${previousDate}T12:00:00Z`))}</time></span>}
      {showPreviousValue && !previousDate && <span className="rp-number-date rp-number-previous">No earlier result</span>}
      {goal && <span className="rp-number-goal">{formatGoal(goal, unit)}</span>}
      {showPreviousValue && <span className="rp-number-result-link">History & method <ArrowRight size={14} aria-hidden="true" /></span>}
    </button>
  </article>
}
