import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { useResearch } from './ResearchContext'
import { InfoTooltip } from '../components/ui/InfoTooltip'
import { memberMetricMethods, memberMetricReferenceIds } from '../data/scientificReferences'
import StudyReferences from '../components/ui/StudyReferences'
import MeasurementResult from './MeasurementResult'
import { dateOnly, displayNumber, pastDate } from './mobileTasks'
import { clientJourneyState, messagesPath } from './navigation'
import ClientBackLink from './ClientBackLink'
import BodyMeasurementViews, { BodyOverview } from './BodyMeasurementViews'
import { bodyMetrics } from './bodyMeasurements'
import MethodInfo from './MethodInfo'
import MeasurementTile, { MeasurementChange } from './MeasurementTile'
import { performanceGoal, performanceReadings } from './measurementChanges'

export default function Evidence() {
  const { member, today: suppliedToday } = useResearch()
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const returnState = location.state
  const today = suppliedToday instanceof Date ? suppliedToday.toISOString().slice(0, 10) : dateOnly(suppliedToday)
  const evidence = member.hasBaseline === false ? [] : member.evidence.filter(metric => metric.recorded !== false)
  const requested = params.get('metric')
  const group = bodyMetrics.some(metric => metric.id === requested) ? 'body' : evidence.some(metric => metric.id === requested) || params.get('group') === 'performance' ? 'performance' : 'body'
  const selected = group === 'body' ? bodyMetrics.find(metric => metric.id === requested) || bodyMetrics[0] : evidence.find(metric => metric.id === requested) || evidence[0]
  const returnTo = `/experience/progress${group === 'performance' && selected ? `?view=trends&metric=${encodeURIComponent(selected.id)}` : ''}`
  const referenceState = clientJourneyState(location)
  const detail = params.get('detail') || (requested ? member.preferences.insightMode === 'advanced' ? 'method' : 'result' : 'overview')
  const tab = ['overview', 'result', 'history', 'method'].includes(detail) ? detail : 'overview'
  const history = selected ? member.assessmentHistory.filter(entry => entry.evidenceId === selected.id && Number.isFinite(entry.value) && pastDate(entry.date, today)).slice().sort((a, b) => b.date.localeCompare(a.date)) : []
  const choose = (metric, nextTab = tab, nextGroup = bodyMetrics.some(item => item.id === metric) ? 'body' : 'performance') => setParams({ ...(metric ? { metric } : {}), group: nextGroup, detail: nextTab }, { state: returnState })
  return <div className="rp-page rp-stack rp-task-page">
    <header><ClientBackLink fallback={returnTo} /><div className="rp-compact-heading"><h1>My measurements</h1>{group === 'body' && <MethodInfo id="body" />}</div></header>
    {requested && ![...bodyMetrics, ...evidence].some(metric => metric.id === requested) && <p role="status" className="rp-notice">That measure is unavailable or awaiting assessment. Choose a recorded performance measure or a body measurement.</p>}
    <nav className="rp-choice-row" aria-label="Measurement detail">{[['overview', 'Overview'], ['result', 'Result'], ['history', 'History'], ['method', 'Method']].map(([id, label]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => choose(selected?.id, id, group)}>{label}</button>)}</nav>
    {tab === 'overview' ? <>
      <nav className="rp-choice-row" aria-label="Measurement category">{[['body', 'Body'], ['performance', 'Performance']].map(([id, label]) => <button key={id} type="button" aria-pressed={group === id} onClick={() => choose(id === 'body' ? 'weightKg' : evidence[0]?.id, 'overview', id)}>{label}</button>)}</nav>
      {group === 'body' ? <BodyOverview member={member} choose={choose} /> : evidence.length ? <section className="rp-stack">
        <div className="rp-number-grid">{evidence.map(metric => {
          const points = performanceReadings(metric, member.assessmentHistory, today)
          const latest = points.at(-1)
          const previous = points.at(-2)
          return <MeasurementTile key={metric.id} label={metric.label} unit={metric.unit} value={latest?.value} date={latest?.date} previousValue={previous?.value} previousDate={previous?.date} goal={performanceGoal(metric)} info={metric.protocol || 'Ask your coach to document this protocol.'} referenceIds={memberMetricReferenceIds[metric.id]} onOpen={() => choose(metric.id, 'result')}><Link className="rp-link" to={`/experience/progress/studies${memberMetricMethods[metric.id] ? `?method=${memberMetricMethods[metric.id]}` : ''}`} state={referenceState}>Protocol studies & limits</Link></MeasurementTile>
        })}</div>
        <p className="rp-muted text-xs">Changes compare dated results with the current planned goal. Select a measure for the baseline, target and full history.</p>
      </section> : <p className="rp-notice">Performance assessment awaiting your coach. No template values are shown as personal results.</p>}
    </> : <>
      <label className="rp-field">Measurement<select className="rp-input" value={selected?.id || ''} onChange={event => choose(event.target.value)}>
        {!selected && <option value="">No recorded performance measure</option>}
        <optgroup label="Body">{bodyMetrics.map(metric => <option key={metric.id} value={metric.id}>{metric.label}{metric.id === 'bmi' ? ' (calculated)' : ''}</option>)}</optgroup>
        {evidence.length > 0 && <optgroup label="Performance">{evidence.map(metric => <option key={metric.id} value={metric.id}>{metric.label}</option>)}</optgroup>}
      </select></label>
      {group === 'body' ? <BodyMeasurementViews member={member} metric={selected} tab={tab} choose={choose} /> : !selected ? <section className="rp-card rp-stack"><h2>Assessment awaiting your coach</h2><p>No recorded baseline is available. Sample values are not personal results.</p><Link className="rp-button" to={messagesPath} state={referenceState}>Ask about my assessment</Link></section> : <>
      <section className="rp-card rp-stack" aria-label={selected.label}>
        <div className="rp-compact-heading"><h2>{selected.label}</h2><InfoTooltip title={`${selected.label}: measurement protocol`} text={selected.protocol} referenceIds={memberMetricReferenceIds[selected.id]}><p>Compare like-for-like setups. A change does not establish cause, diagnosis or clearance. Planned targets are not published norms.</p><Link className="rp-link" to={`/experience/progress/studies${memberMetricMethods[selected.id] ? `?method=${memberMetricMethods[selected.id]}` : ''}`} state={referenceState}>Studies & methods</Link></InfoTooltip></div>
        {tab === 'result' && <MeasurementResult metric={selected} today={today} />}
        {tab === 'history' && <><p className="rp-muted text-sm">Changes compare with the preceding dated result, including a recorded baseline, using the current planned goal.</p><div className="rp-table-scroll" role="region" aria-label={`Dated history for ${selected.label}; scroll for all columns`} tabIndex={0}><table><caption className="sr-only">Dated history for {selected.label}</caption><thead><tr><th>Date</th><th>Result</th><th>Note</th></tr></thead><tbody>{history.length ? history.map(entry => {
          const previous = performanceReadings(selected, member.assessmentHistory, today).filter(point => point.date < dateOnly(entry.date)).at(-1)
          return <tr key={entry.id}><td>{dateOnly(entry.date)}</td><td>{displayNumber(entry.value)} {entry.unit}<MeasurementChange current={entry.value} previous={previous?.value} goal={performanceGoal(selected)} unit={entry.unit} compact />{previous && <small>Since {previous.date}</small>}</td><td>{entry.note || 'No note'}</td></tr>
        }) : <tr><td colSpan={3}>No historical measurements recorded yet.</td></tr>}</tbody></table></div></>}
        {tab === 'method' && <><h3>Recorded protocol</h3><p>{selected.protocol || 'Ask your coach to document the protocol.'}</p><p className="rp-muted text-sm">{selected.source === 'Self-reported' ? 'Member-reported, not independently measured.' : 'A recorded measurement, not a diagnosis.'} Compare the same equipment, conditions and trial-selection method.</p>{memberMetricReferenceIds[selected.id] ? <StudyReferences ids={memberMetricReferenceIds[selected.id]} /> : <p className="rp-notice">A descriptive training log or coach-defined measure; no validated clinical scoring method is attached.</p>}<Link className="rp-link" to={`/experience/progress/studies${memberMetricMethods[selected.id] ? `?method=${memberMetricMethods[selected.id]}` : ''}`}>Methods & source limitations</Link></>}
      </section>
      <Link className="rp-secondary" to="/experience/coach">Discuss with my coach</Link>
      </>}
    </>}
  </div>
}
