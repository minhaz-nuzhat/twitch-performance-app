import { MetricBars } from './Visuals'
import MethodInfo from './MethodInfo'
import { dateOnly, displayNumber, measurementSummary } from './mobileTasks'
import { MeasurementChange } from './MeasurementTile'
import { performanceGoal } from './measurementChanges'

export default function MeasurementResult({ metric, today, formatDate = dateOnly, dateHeading = 'Latest' }) {
  const result = measurementSummary(metric, today)
  return <div className="rp-stack rp-measure-result">
    <div className="rp-compact-heading"><div><p className="rp-muted text-xs">{dateHeading} · {result.currentReady ? formatDate(metric.date) : 'Awaiting valid date'}</p><p className="rp-big-value">{result.currentReady ? displayNumber(metric.current) : '—'} <small>{metric.unit}</small></p></div><span className="rp-pill">{metric.source || 'Source not recorded'}</span></div>
    <MetricBars baseline={result.baselineReady ? metric.baseline : null} current={result.currentReady ? metric.current : null} target={metric.target} unit={metric.unit} label={metric.label} higherIsBetter={metric.higherIsBetter} />
    <div className="rp-method-link"><span>{result.percent == null ? 'Target comparison awaits valid dated values' : `${result.percent}% of baseline-to-target distance`}</span><MethodInfo id="target-distance" /></div>
    {result.change !== null && <div><MeasurementChange current={metric.current} previous={metric.baseline} goal={performanceGoal(metric)} unit={metric.unit} /><p className="rp-muted text-xs">Since baseline {formatDate(metric.baselineDate)}. Target is planned.</p></div>}
    <p>{metric.interpretation || 'Ask your coach to interpret this measure.'}</p>
    <p className="rp-next-step"><strong>Next:</strong> {metric.coachAction || 'Discuss the result with your coach.'}</p>
  </div>
}
