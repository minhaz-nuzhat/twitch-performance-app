import { MetricBars } from './Visuals'
import MethodInfo from './MethodInfo'
import { dateOnly, displayNumber, measurementSummary } from './mobileTasks'

export default function MeasurementResult({ metric, today }) {
  const result = measurementSummary(metric, today)
  return <div className="rp-stack rp-measure-result">
    <div className="rp-compact-heading"><div><p className="rp-muted text-xs">Latest · {result.currentReady ? dateOnly(metric.date) : 'Awaiting valid date'}</p><p className="rp-big-value">{result.currentReady ? displayNumber(metric.current) : '—'} <small>{metric.unit}</small></p></div><span className="rp-pill">{metric.source || 'Source not recorded'}</span></div>
    <MetricBars baseline={result.baselineReady ? metric.baseline : null} current={result.currentReady ? metric.current : null} target={metric.target} unit={metric.unit} label={metric.label} higherIsBetter={metric.higherIsBetter} />
    <div className="rp-method-link"><span>{result.percent == null ? 'Target comparison awaits valid dated values' : `${result.percent}% of baseline-to-target distance`}</span><MethodInfo id="target-distance" /></div>
    {result.change !== null && <p className="rp-muted text-xs">Change {result.change > 0 ? '+' : ''}{displayNumber(result.change)} {metric.unit} · baseline {dateOnly(metric.baselineDate)}. Target is planned.</p>}
    <p>{metric.interpretation || 'Ask your coach to interpret this measure.'}</p>
    <p className="rp-next-step"><strong>Next:</strong> {metric.coachAction || 'Discuss the result with your coach.'}</p>
  </div>
}
